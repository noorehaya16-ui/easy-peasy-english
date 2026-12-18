const { L, ul, pn, pics, rib, logo, at, page, whyPage } = require('./common.js');
const C = L.CAST;

const trophy = s => L.icon('trophy', s);
const target = s => `<svg viewBox="0 0 100 100" width="${s}" height="${s}"><circle cx="46" cy="54" r="38" fill="#e53935"/><circle cx="46" cy="54" r="27" fill="#fff"/><circle cx="46" cy="54" r="17" fill="#e53935"/><circle cx="46" cy="54" r="7" fill="#fff"/><path d="M46 54L88 12" stroke="#37474f" stroke-width="4" stroke-linecap="round"/><path d="M88 12l-3 14-9-9zM88 12l-14 3 9 9z" fill="#1e88e5"/></svg>`;
const kidsRow = (arr) => `<div style="display:flex;justify-content:center;gap:2px">${arr.join('')}</div>`;

// ---------- Cover ----------
function cover() {
  const bg = `<div class="bg" style="background:linear-gradient(#fff 0%,#fdf7ef 60%,#f7e7cd 100%)"></div>`;
  const deco = at(L.rainbow(170), 'left:16px;top:20px') + at(L.sunFace(76), 'right:24px;top:20px') + at(L.starDeco(18, '#9575cd'), 'left:230px;top:40px') + at(L.starDeco(14, '#f06292'), 'right:150px;top:100px') + at(L.starDeco(20, '#26a69a'), 'left:12px;top:306px') + at(L.icon('book', 66), 'left:18px;top:150px;transform:rotate(-12deg)');
  const title = `<div class="abs" style="left:58px;right:58px;top:178px;height:250px;border:3px dashed #9e8ac4;border-radius:44px;background:#fff;text-align:center;font-family:Fredoka;font-weight:700;text-transform:uppercase;padding-top:14px;box-shadow:0 4px 10px rgba(0,0,0,.08)">
     <div style="font-size:70px;color:#3b1f4f;line-height:1">English</div>
     <div style="font-size:54px;color:#b3295c;line-height:1.02">Course Outline</div>
     <div style="font-size:50px;color:#3b1f4f;line-height:1.02">For Ages 6&ndash;9</div>
     <div style="font-size:38px;color:#b3295c;line-height:1.05">(2 Months)</div></div>` +
    at(`<span class="bubble r" style="--pc:#26a69a;font-size:15px;font-family:Fredoka;font-weight:700">Let&rsquo;s Learn!</span>`, 'right:30px;top:134px');
  const obj = `<div class="abs" style="left:26px;top:452px;width:370px;border:2.5px solid #7b3fb0;border-radius:16px;background:#fff;padding:10px 12px 10px 78px;box-shadow:0 3px 8px rgba(0,0,0,.1)">
     <div style="position:absolute;left:10px;top:12px">${target(58)}</div>
     <span style="display:inline-block;background:#7b3fb0;color:#fff;font:700 15px/1 Fredoka;padding:3px 14px;border-radius:12px;text-transform:uppercase;margin-bottom:5px">Objective</span>
     <div style="font:700 12.5px/1.38 Nunito;color:#26323d">To build foundational English skills through immersive, age-appropriate, fun-filled activities across listening, speaking, reading and writing.</div></div>` +
    at(C.boy4({ size: 120, armL: 'up', armR: 'hold', shirt: '#43a047' }), 'right:112px;top:410px') + at(C.girl1({ size: 112, armR: 'hold', shirt: '#fbc02d' }), 'right:10px;top:420px') + at(L.icon('blocks', 52), 'right:96px;top:520px');
  const box = (col, title, line1, line2, ic) => `<div style="flex:1;border:2.5px solid ${col};border-radius:16px;background:#fff;text-align:center;padding:30px 4px 10px;position:relative;box-shadow:0 3px 8px rgba(0,0,0,.1)">
     <div style="position:absolute;left:50%;top:-26px;margin-left:-28px;width:56px;height:56px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;border:3px solid ${col};box-shadow:0 2px 4px rgba(0,0,0,.15)">${ic}</div>
     <div style="font:700 15px/1.05 Fredoka;color:${col};text-transform:uppercase;margin-bottom:6px">${title}</div>
     <div style="border-top:2px dashed ${col}55;padding-top:5px;font:800 13px/1.25 Nunito;color:#26323d">${line1}${line2 ? `<br><span style="font-size:10.5px;font-weight:700">${line2}</span>` : ''}</div></div>`;
  const white = n => L.icon(n, 36);
  const info = `<div class="abs" style="left:18px;right:18px;top:606px;display:flex;gap:9px">
     ${box('#d81b60', 'Course Duration', '2 Months', '', white('calendar'))}
     ${box('#1e88e5', 'Class Duration', '60 Minutes', '', white('clock'))}
     ${box('#43a047', 'Classes Days', '4 Days/Week', '(Monday&ndash;Thursday)', white('blocks'))}
     ${box('#7b3fb0', 'Weekly Parent Feedback', 'Weekly', 'Parent Feedback', white('clipboard'))}</div>`;
  const desk = `<div class="abs" style="left:0;right:0;bottom:0;height:118px;background:linear-gradient(#e3b074,#c98f55)"></div>`;
  const kids = at(C.boy3({ size: 118, armR: 'hold', armL: 'hold', shirt: '#ef6c00' }), 'left:20px;top:752px') + at(C.girl2({ size: 118, armL: 'up', shirt: '#ec407a' }), 'left:176px;top:746px') + at(C.boy1({ size: 118, armL: 'hold', armR: 'hold', shirt: '#1e88e5' }), 'left:344px;top:752px') + at(C.girl3({ size: 118, armL: 'hold', armR: 'hold', shirt: '#7e57c2' }), 'left:490px;top:746px') +
    at(L.icon('globe', 66), 'left:290px;top:770px') + at(L.icon('book', 64), 'left:8px;top:834px') + at(L.icon('book', 64), 'right:8px;top:834px') + at(L.icon('pencil', 56), 'left:140px;top:844px') + at(L.icon('crayons', 56), 'right:150px;top:848px');
  const ban = at(`<div style="background:#6d3a9c;color:#fff;font:700 18px/1 Fredoka;padding:8px 30px;border-radius:6px;box-shadow:0 3px 0 rgba(0,0,0,.2);white-space:nowrap">Learn Today, Lead Tomorrow!</div>`, 'left:50%;bottom:10px;transform:translateX(-50%)');
  return page(`${bg}${deco}${at(logo(150), 'left:50%;top:22px;transform:translateX(-50%)')}${title}${obj}${info}${desk}${kids}${ban}`);
}

// ---------- Week pages ----------
function skill(name, ic, col, items, art) {
  return `<div class="pn" style="--pc:${col};padding:7px 9px 8px;min-height:100px">
    <div style="display:flex;align-items:center;gap:6px;margin-bottom:3px">${L.icon(ic, 26)}<h4 style="margin:0;font:700 17px/1 Fredoka;color:${col}">${name}</h4></div>
    ${ul(items)}${art ? `<div class="abs" style="right:6px;bottom:2px">${art}</div>` : ''}</div>`;
}
function weekB(d) {
  const bg = `<div class="bg" style="background:linear-gradient(${d.bg})"></div>`;
  const stars = [[20, 60], [590, 80], [560, 330], [30, 560]].map(([x, y]) => at(L.starDeco(18, d.star), `left:${x}px;top:${y}px;opacity:.7`)).join('');
  const header = `<div style="margin:30px 66px 0">${rib(d.t1, d.t2, d.col, d.dark)}</div>
    <div class="theme" style="--tc:${d.col};margin-top:-1px;font-size:15.5px;padding:5px 20px">Theme: <b>${d.theme}</b></div>`;
  const top = `<div class="grid" style="grid-template-columns:1.05fr .95fr">
     ${pn('Learning Outcomes:', d.col, ul(d.outcomes), { tint: '#fff', style: 'padding-bottom:6px' })}
     ${pn('Vocabulary Focus:', d.col2 || d.col, `<div style="display:flex;gap:6px;align-items:flex-start"><div style="flex:1">${ul(d.vocab)}</div><div style="display:flex;flex-direction:column;align-items:center;gap:2px">${d.vArt}</div></div>`, { tint: '#fff' })}</div>`;
  const skills = `<div class="grid" style="grid-template-columns:repeat(2,1fr);flex:1;min-height:0">
     ${skill('Listening', 'headphones', '#1565c0', d.listening, d.aL)}
     ${skill('Speaking', 'chat', '#2e9b4d', d.speaking, d.aS)}
     ${skill('Reading', 'book', '#e65100', d.reading, d.aR)}
     ${skill('Writing', 'pencil', '#6a2fb5', d.writing, d.aW)}</div>`;
  const row = `<div class="grid" style="grid-template-columns:${d.rowCols || '1fr 1fr'}">
     ${pn('Fun Activities', '#d81b60', ul(d.fun) + (d.funArt ? `<div class="abs" style="right:8px;top:6px">${d.funArt}</div>` : ''), { tint: '#fff5f8' })}
     ${pn('Homework:', '#1e88e5', ul(d.hw) + `<div class="abs" style="right:8px;bottom:4px">${L.icon('paper', 40)}</div>`, { tint: '#f0f7ff' })}
     ${d.assess ? pn(d.assess[0], '#3949ab', `<p style="font-weight:800">${d.assess[1]}</p><div style="text-align:center;margin-top:2px">${L.icon('clipboard', 44)}</div>`, { tint: '#f2f3ff', cls: 'c' }) : ''}</div>`;
  const cert = `<div class="pn" style="--pc:#f9a825;background:#fffbea;display:flex;align-items:center;gap:10px;padding:6px 12px"><div>${trophy(44)}</div><div style="flex:1"><h4 style="font:700 16px/1 Fredoka;color:#e65100;margin-bottom:3px;text-align:center">Certificate Reward</h4><div style="display:flex;gap:4px 22px;justify-content:center;flex-wrap:wrap">${d.cert.map(c => `<span style="font:700 12.5px/1.3 Nunito;color:#26323d"><span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:#f9a825;margin-right:6px"></span>${c}</span>`).join('')}</div></div><div>${trophy(44)}</div></div>`;
  return page(`${bg}${stars}<div class="in" style="padding-top:4px;gap:8px">${header}${top}${skills}${row}${cert}</div>${at(d.kL, 'left:-2px;top:34px')}${at(d.kR, 'right:-2px;top:34px')}`);
}

const weeks = [];

weeks.push(weekB({
  bg: '#cfe9fb,#eaf6ff 40%,#fff', star: '#fdd835', col: '#1e5bb8', dark: '#12408a',
  t1: 'Week 1&ndash;2:', t2: 'My Home, My Family &amp; First Sentences!', theme: 'Home, Family &amp; Numbers',
  kL: C.boy1({ size: 96, armL: 'up' }), kR: C.girl1({ size: 96, armR: 'up' }),
  outcomes: ['Talk about family members and rooms in the house', 'Count, read and write numbers 1&ndash;20', 'Read and write simple sentences of 3&ndash;5 words'],
  vocab: ['Family: brother, sister, grandma, grandpa, uncle, aunt', 'House: bedroom, kitchen, bed, table, sofa', 'Numbers (1&ndash;20)'],
  vArt: `<div style="display:flex;gap:0">${C.granny({ size: 40 })}${C.grandpa({ size: 40 })}</div><div style="display:flex;gap:2px">${L.icon('house', 36)}${L.icon('sofa', 36)}</div><div style="font:700 20px/1 Fredoka;color:#e53935">1 <span style="color:#1e88e5">2</span> <span style="color:#43a047">3</span></div>`,
  listening: ['&ldquo;My Family&rdquo; stories with picture clues', 'Number chants and counting songs', 'Listen and tick the right picture'],
  speaking: ['Introduce my family: &ldquo;This is my brother.&rdquo;', 'Count things at home: &ldquo;There are five chairs.&rdquo;', 'Ask and answer &ldquo;How many?&rdquo;'],
  reading: ['Read common sight words (the, is, my, we, he, she)', 'Read short sentences with picture support', 'Match each sentence to its picture'],
  writing: ['Start with a capital letter, end with a full stop', 'Label a picture of my home', 'Write the numbers one to ten in words'],
  aL: C.boy3({ size: 50 }), aS: C.girl2({ size: 50, armR: 'up' }), aR: L.icon('storybook', 44), aW: L.icon('pencil', 44),
  fun: ['Family tree craft', 'Number bingo', '&ldquo;Who Is In My Family?&rdquo; guessing game'], funArt: L.icon('blocks', 40),
  hw: ['Read 3 sentences every day', 'Family tree worksheet'],
  cert: ['Full attendance', 'Best performer of the week'],
}));

weeks.push(weekB({
  bg: '#e4d6f7,#f3ecfc 40%,#fff', star: '#ba68c8', col: '#6a3fb0', dark: '#4a2685',
  t1: 'Week 3&ndash;4:', t2: 'Meet The Magic Words: Grammar Fun!', theme: 'Nouns, Verbs, Adjectives &amp; Pronouns',
  kL: C.girl3({ size: 96, armL: 'up' }), kR: C.boy2({ size: 96, armR: 'up' }),
  outcomes: ['Find naming words (nouns), action words (verbs) and describing words (adjectives)', 'Use he, she, it and they correctly', 'Use a, an and plural -s / -es'],
  vocab: ['Body parts', 'Clothes', 'Opposites: tall / short, hot / cold, old / new'],
  vArt: `<div style="display:flex;gap:2px">${L.icon('shirt', 32)}${L.icon('trousers', 32)}</div><div style="display:flex;gap:2px">${L.icon('cap', 32)}${L.icon('shoe', 32)}</div>`,
  listening: ['Body-part action songs', 'Listen and sort words: noun, verb or adjective', 'Grammar listening games'],
  speaking: ['Describe a friend&rsquo;s clothes: &ldquo;She is wearing a red dress.&rdquo;', 'Say opposite words', 'Act out and name action words (wash, brush, open)'],
  reading: ['Sort words into nouns, verbs and adjectives', 'Read sentences with a / an and plurals', 'Match he, she and they to pictures'],
  writing: ['Write 3 sentences with a noun, a verb and an adjective', 'Spell plurals (cat &rarr; cats, box &rarr; boxes)', 'Describe a picture with &ldquo;is&rdquo; and &ldquo;are&rdquo;'],
  aL: C.girl2({ size: 50 }), aS: C.boy1({ size: 50, armL: 'up' }), aR: L.icon('card', 0) && L.icon('book', 42), aW: L.icon('pencil', 44),
  fun: ['&ldquo;Dress-Up And Describe&rdquo; game', 'Word sorting race', '&ldquo;Noun, Verb Or Adjective?&rdquo; card game'], funArt: L.icon('question', 36),
  hw: ['Find 5 nouns at home', 'Grammar worksheet'],
  assess: ['Mid-Term Assessment', '(End of Week 4)'], rowCols: '1.15fr .95fr .8fr',
  cert: ['Full attendance', 'Best performer of the month'],
}));

weeks.push(weekB({
  bg: '#cdeccf,#e8f7e9 40%,#fff', star: '#66bb6a', col: '#2e8b3d', dark: '#1e6428',
  t1: 'Week 5&ndash;6:', t2: 'Talk, Read, And Write!', theme: 'My Day, Time &amp; Questions',
  kL: C.girl5({ size: 96, armL: 'up' }), kR: C.boy4({ size: 96, armR: 'up' }),
  outcomes: ['Ask and answer questions with What, Where, Who and When', 'Tell the time on the hour and half hour', 'Write about my day: &ldquo;I wake up at seven.&rdquo;'],
  vocab: ['Days of the week', 'Time words: morning, afternoon, evening, o&rsquo;clock', 'Routine verbs: wake up, go to school, play, sleep'],
  vArt: `<div style="display:flex;gap:2px">${L.icon('clock', 38)}${L.icon('clockThree', 38)}</div>${L.icon('calendar', 38)}`,
  listening: ['Stories about a child&rsquo;s day', 'Listen and write the time', 'Answer WH questions'],
  speaking: ['Ask and answer: &ldquo;What time do you wake up?&rdquo;', 'Pair speaking practice', 'Retell a story: first, next, then, finally'],
  reading: ['Read short stories', 'Fill in the blanks with the right verb', 'Put sentences in the correct order'],
  writing: ['Start a journal: five sentences about my day', 'Answer questions in full sentences', 'Write a short paragraph: &ldquo;My Day&rdquo;'],
  aL: C.boy2({ size: 50 }), aS: L.icon('question', 42), aR: L.icon('storybook', 44), aW: C.girl1({ size: 50, armR: 'up' }),
  fun: ['Role play: A Day At School', 'Question ball game', 'Story building chain'], funArt: C.girl2({ size: 50 }),
  hw: ['Write 5 sentences daily', 'Speak with parents (practice task)', 'Story PDF'],
  cert: ['The most confident speaker'],
}));

weeks.push(weekB({
  bg: '#fbd3e2,#fdeaf1 40%,#fff', star: '#f06292', col: '#d81b60', dark: '#ad1457',
  t1: 'Week 7&ndash;8:', t2: 'Let&rsquo;s Show What We Know!', theme: 'My Town, The Weather &amp; Our Final Stories',
  kL: C.girl4({ size: 96, armL: 'up' }), kR: C.boy3({ size: 96, armR: 'up' }),
  outcomes: ['Speak in sentences about my town and the weather', 'Read short passages and answer questions', 'Write a simple story with a beginning, middle and end'],
  vocab: ['Places: school, park, shop, hospital', 'Weather: sunny, rainy, windy, cloudy', 'Seasons: summer, winter', 'Revision of all topics'],
  vArt: `<div style="display:flex;gap:2px">${L.icon('school', 34)}${L.icon('shop', 34)}</div><div style="display:flex;gap:2px">${L.icon('sun', 34)}${L.icon('rain', 34)}</div>`,
  listening: ['Listen to a weather report', 'Review stories', 'Listen to presentations and ask one question'],
  speaking: ['Present a short story', 'Talk about the weather where I live', 'Group discussion'],
  reading: ['Read short passages', 'Answer comprehension questions', 'Find the key details'],
  writing: ['Write a full story', 'Add drawings', 'Grammar revision: capitals, full stops, question marks'],
  aL: L.icon('wind', 42), aS: C.girl2({ size: 50, armR: 'up' }), aR: L.icon('storybook', 44), aW: L.icon('easel', 44),
  fun: ['Story showcase', 'Story competition', 'Group games'], funArt: L.icon('microphone', 0) && L.icon('mic', 40),
  hw: ['Final story writing', 'YouTube (story link)'],
  assess: ['Final Assessment', '(End of Week 8)'], rowCols: '1.1fr .95fr .85fr',
  cert: ['70% attendance throughout the course', 'Best performer throughout the course', 'Best story writer'],
}));

module.exports = () => [cover(), ...weeks, whyPage('class')];
