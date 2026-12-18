const { L, ul, pn, pics, rib, logo, at, page, whyPage } = require('./common.js');
const C = L.CAST;

const board = (extra = '') => `<div class="bg" style="background:radial-gradient(ellipse at 30% 20%,#2d7a50 0%,#1f5b3a 55%,#174a2f 100%)"></div>
  <div class="bg" style="opacity:.16;background:repeating-linear-gradient(115deg,transparent 0 22px,rgba(255,255,255,.5) 22px 23px)"></div>${extra}`;
const chalk = (t, css) => at(t, `font:700 40px Fredoka;color:rgba(255,255,255,.22);${css}`);
const doodles = chalk('ABC', 'left:14px;top:300px;transform:rotate(-8deg)') + chalk('123', 'right:14px;top:420px;transform:rotate(6deg)') + chalk('abc', 'right:30px;top:260px;font-size:30px') + at(L.starDeco(34, 'rgba(255,255,255,.2)'), 'left:24px;top:560px') + at(L.starDeco(26, 'rgba(255,255,255,.2)'), 'right:24px;top:640px');
const desk = (h = 70) => `<div class="abs" style="left:0;right:0;bottom:0;height:${h}px;background:linear-gradient(#c98f55,#a8743a);box-shadow:inset 0 5px 0 #d9a870"></div>`;
const titleTxt = (t, size, col, stroke = '#0b3d22') => `<div style="font:700 ${size}px/1 Fredoka;color:${col};text-transform:uppercase;-webkit-text-stroke:${Math.round(size / 9)}px ${stroke};paint-order:stroke fill;text-shadow:0 4px 0 rgba(0,0,0,.35);letter-spacing:.5px">${t}</div>`;

// ---------- Cover ----------
function cover() {
  const top = `<div class="abs" style="left:0;right:0;top:0;height:230px;background:#fff;border-radius:0 0 50% 50%/0 0 60px 60px;border-bottom:5px solid #c2185b"></div>`;
  const ic = (col, icn, name) => `<div style="text-align:center;width:104px"><div style="width:62px;height:62px;border-radius:50%;background:${col};margin:0 auto;display:flex;align-items:center;justify-content:center;border:3px solid #fff">${icn}</div><div style="font:700 12px/1 Fredoka;color:#fff;margin-top:5px;letter-spacing:.4px">${name}</div></div>`;
  const w = n => L.icon(n, 36);
  return page(`${board(doodles)}${top}${at(logo(160), 'left:50%;top:26px;transform:translateX(-50%)')}
   ${at(L.icon('book', 56), 'left:16px;top:16px;transform:rotate(-10deg)')}${at(L.starDeco(18, '#5e35b1'), 'right:60px;top:30px')}${at(L.starDeco(14, '#ec407a'), 'left:130px;top:70px')}
   <div class="abs" style="left:0;right:0;top:236px;text-align:center">
     ${titleTxt('English', 84, '#fff')}${titleTxt('Fluency', 88, '#ffd400', '#0b3d22')}${titleTxt('Course', 84, '#fff')}</div>
   <div class="abs" style="left:150px;right:150px;top:572px;border:3px dashed #fff;border-radius:22px;background:rgba(0,0,0,.22);text-align:center;padding:8px 0 10px">
     <div style="font:700 30px/1 Fredoka;color:#fff">(Ages 10&ndash;13)</div><div style="font:700 38px/1.05 Fredoka;color:#ffd400;margin-top:3px">&ndash; 8 Weeks &ndash;</div></div>
   <div class="abs" style="left:20px;right:20px;top:690px;display:flex;justify-content:space-between;align-items:flex-start">
     ${ic('#7b3fb0', w('headphones'), 'LISTENING')}${ic('#d81b60', w('mic'), 'SPEAKING')}${ic('#43a047', w('book'), 'READING')}${ic('#1e88e5', w('pencil'), 'WRITING')}</div>
   <div class="abs" style="left:50%;top:776px;transform:translateX(-50%);background:#2e1a47;color:#fff;font:700 15px/1 Fredoka;text-transform:uppercase;padding:9px 20px;border-radius:20px;white-space:nowrap;display:flex;gap:8px;align-items:center">${L.starDeco(18)}+ Confidence Building</div>
   ${desk(92)}
   ${at(L.icon('book', 80), 'left:8px;top:810px')}${at(L.icon('book', 80), 'left:66px;top:822px')}${at(L.icon('pencil', 60), 'left:170px;top:830px')}
   <div class="abs" style="left:236px;top:818px;width:170px;height:70px;background:#fffdf3;border:3px solid #7b4a1e;border-radius:4px;transform:perspective(200px) rotateX(18deg);box-shadow:0 4px 8px rgba(0,0,0,.3)"><div style="margin:12px 14px;border-top:2px solid #b0bec5;height:0"></div><div style="margin:10px 14px;border-top:2px solid #b0bec5"></div></div>
   ${at(L.icon('clock', 84), 'right:8px;top:806px')}${at(L.icon('book', 70), 'right:98px;top:834px')}${at(L.icon('globe', 84), 'left:14px;top:226px')}${at(L.icon('bag', 90), 'right:6px;top:236px')}${at(L.icon('apple', 60), 'left:6px;top:350px')}`);
}

// ---------- Info page ----------
function info() {
  const bg = `<div class="bg" style="background:linear-gradient(#fff3d1,#fde9b9)"></div>`;
  const bunting = `<svg class="abs" style="left:0;top:0" width="640" height="50" viewBox="0 0 640 50"><path d="M0 6q320 26 640 0" stroke="#8d6e63" stroke-width="2" fill="none"/>${['#42a5f5', '#66bb6a', '#fb8c00', '#ec407a', '#fdd835', '#ab47bc', '#26a69a', '#ef5350', '#5c6bc0', '#9ccc65'].map((c, i) => `<path d="M${14 + i * 64} ${8 + Math.sin(i / 1.6) * 0 + [4, 10, 15, 19, 21, 21, 19, 15, 10, 4][i]}l24 0l-12 26z" fill="${c}"/>`).join('')}</svg>`;
  const head = `<div class="abs" style="left:18px;top:60px;width:390px;text-align:left">
     <div style="font:700 36px/1 Fredoka;color:#0d2b55;text-transform:uppercase">We Use</div>
     <div style="font:700 42px/1 Fredoka;color:#e65100;text-transform:uppercase;-webkit-text-stroke:1px #fff;paint-order:stroke fill;line-height:1.02">Role-Play Games, &amp; Group Activities</div>
     <div style="display:inline-block;margin-top:8px;background:#5b2a9b;color:#fff;font:700 18px/1 Fredoka;padding:7px 16px;border-radius:10px;text-transform:uppercase">&mdash; No Boring Lectures!</div></div>` + at(C.boy3({ size: 140, armL: 'up', shirt: '#1e3a6b' }), 'right:14px;top:46px') + at(L.icon('book', 52), 'right:156px;top:116px');
  const goals = `<div class="abs" style="left:14px;right:14px;top:280px;border:3px solid #1e88e5;border-radius:18px;background:#fff;padding:12px 14px 12px 14px;display:flex;gap:14px;align-items:center">
     <div style="flex:1"><div style="display:flex;gap:10px;align-items:center;margin-bottom:8px">${L.icon('rocket', 0) && ''}<svg viewBox="0 0 100 100" width="50" height="50"><circle cx="46" cy="54" r="38" fill="#e53935"/><circle cx="46" cy="54" r="27" fill="#fff"/><circle cx="46" cy="54" r="17" fill="#e53935"/><circle cx="46" cy="54" r="7" fill="#fff"/><path d="M46 54L88 12" stroke="#37474f" stroke-width="4" stroke-linecap="round"/></svg><div style="font:700 24px/1.05 Fredoka;color:#0d2b55;text-transform:uppercase">By Week 8,<br><span style="color:#1e88e5">Your Child Will:</span></div></div>
     ${[['Speak for one minute on a familiar topic with growing fluency', 'chat'], ['Write clear, well-organised paragraphs with fewer grammar mistakes', 'pencil'], ['Follow the main idea of age-appropriate English videos and podcasts', 'camera']].map(([t, n]) => `<div style="display:flex;gap:9px;align-items:center;border-bottom:2px dotted #90caf9;padding:7px 0"><span style="flex:none;width:24px;height:24px;border-radius:5px;background:#2e9b4d;color:#fff;font:700 16px/24px Fredoka;text-align:center">&#10003;</span><span style="flex:1;font:800 14px/1.25 Nunito;color:#26323d">${t}</span>${L.icon(n, 34)}</div>`).join('')}</div>
     <div style="width:150px;height:150px;border-radius:50%;border:4px solid #1e88e5;overflow:hidden;background:#e3f2fd;flex:none;display:flex;align-items:flex-end;justify-content:center">${C.girl1({ size: 140, armR: 'up', armL: 'hold', shirt: '#ec407a' })}</div></div>`;
  const rewards = `<div class="abs" style="left:14px;right:14px;top:520px;border:3px solid #7b3fb0;border-radius:18px;background:#fff;padding:10px 14px 12px">
     <div style="display:flex;justify-content:space-between;align-items:center"><div style="font:700 22px/1 Fredoka;color:#4a1d86;text-transform:uppercase">Assessment &amp; Rewards System</div>${L.icon('trophy', 40)}</div>
     <div style="display:flex;gap:12px;align-items:center;margin-top:6px"><div style="flex:1">
     ${[['starShape', 'Star points for homework, speaking and class participation'], ['clipboard', 'Week 4 &amp; 8: speaking and writing review with 1-to-1 written feedback'], ['trophy', 'Top 3 students get a &ldquo;Star Performer&rdquo; E-Certificate'], ['certificate', 'Students get an E-Certificate on completion of the course']].map(([n, t]) => `<div style="display:flex;gap:8px;align-items:center;margin:4px 0">${L.icon(n, 28)}<span style="font:800 13px/1.25 Nunito;color:#26323d">${t}</span></div>`).join('')}</div>
     <div style="width:158px;flex:none;background:#fff8dc;border:3px solid #e0a82e;border-radius:6px;text-align:center;padding:8px 4px;transform:rotate(3deg);box-shadow:0 3px 6px rgba(0,0,0,.2)"><div style="font:700 15px/1 Fredoka;color:#6d4c41">STAR<br>PERFORMER</div><div style="font:700 9px Fredoka;color:#fff;background:#1e5bb8;margin:4px 14px;border-radius:3px;padding:1px 0">E-CERTIFICATE</div>${L.icon('starShape', 32)}</div></div></div>`;
  const parent = `<div class="abs" style="left:14px;right:14px;top:714px;border:3px solid #2e9b4d;border-radius:18px;background:#fff;padding:10px 14px 12px">
     <div style="font:700 22px/1.05 Fredoka;color:#1b6b34;text-transform:uppercase">Parent Support &ndash; We Keep You Updated</div>
     <div style="display:flex;gap:10px;align-items:flex-end;margin-top:6px"><div style="flex:1">
     ${[['calendar', 'Every Sunday: voice note on WhatsApp with your child&rsquo;s weekly progress'], ['speech', 'Urdu support for beginners: we explain tough concepts in Urdu if needed'], ['chat', 'Open Q&amp;A: parents can WhatsApp for any queries during the course']].map(([n, t]) => `<div style="display:flex;gap:8px;align-items:center;margin:5px 0">${L.icon(n, 30)}<span style="font:800 13px/1.25 Nunito;color:#26323d">${t}</span></div>`).join('')}</div>
     <div style="width:120px;flex:none;margin-bottom:-12px">${C.mama({ size: 118, armL: 'hold', armR: 'up' })}</div></div></div>`;
  return page(`${bg}${bunting}${head}${goals}${rewards}${parent}`);
}

// ---------- Week pages ----------
function weekC(d) {
  const panel = (name, col, icn, items) => `<div class="pn" style="--pc:${col};border-radius:18px;border-width:3px;padding:8px 10px 8px 62px;background:#fffdf5;position:relative">
     <div style="position:absolute;left:-2px;top:50%;margin-top:-26px;width:54px;height:54px;border-radius:50%;background:${col};border:3px solid #fff;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 4px rgba(0,0,0,.3)">${icn}</div>
     <span style="display:inline-block;background:${col};color:#fff;font:700 15px/1 Fredoka;text-transform:uppercase;padding:4px 16px;border-radius:12px;margin-bottom:4px;letter-spacing:.4px">${name}</span>
     <ul>${items.map(i => `<li style="font-size:12.6px">${i}</li>`).join('')}</ul></div>`;
  const wi = n => L.icon(n, 32);
  const head = `<div style="text-align:center;margin-top:4px;position:relative;z-index:1">${d.logo ? `<div style="display:inline-block;background:#fff;border-radius:14px;padding:4px 20px 2px;margin-bottom:2px">${logo(110)}</div>` : ''}${titleTxt(d.t1, d.logo ? 62 : 72, '#fff')}<div style="margin-top:4px">${titleTxt(d.t2, d.t2size || 34, '#ffd400')}</div>${d.t3 ? titleTxt(d.t3, d.t2size || 34, '#ffd400') : ''}</div>`;
  const special = d.special ? `<div class="pn" style="--pc:#ffd400;background:#14452c;border:3px solid #ffd400;border-radius:14px;padding:7px 14px;display:flex;gap:10px;align-items:center"><div>${d.special[0]}</div><div><div style="font:700 15px/1.1 Fredoka;color:#ffd400;text-transform:uppercase">${d.special[1]}</div><div style="font:700 12.5px/1.3 Nunito;color:#fff">${d.special[2]}</div></div></div>` : '';
  const out = `<div class="pn" style="--pc:#ffd400;background:${d.outBg};border:3px solid #ffd400;border-radius:18px;padding:9px 14px 10px">
     <h4 style="font:700 20px/1 Fredoka;color:#fff;text-align:center;text-transform:uppercase;margin:0">Learning Outcomes &ndash; ${d.t1.replace('Week ', 'Week ')}</h4>
     <div style="font:700 12px Nunito;color:#ffd400;text-align:center;margin:2px 0 5px">Your child will be able to:</div>
     ${d.outcomes.map((o, i) => `<div style="display:flex;gap:9px;align-items:flex-start;margin:4px 0"><span style="flex:none;width:22px;height:22px;border-radius:50%;background:#ffd400;color:#2e1a47;font:700 13px/22px Fredoka;text-align:center">${i + 1}</span><span style="font:700 12.8px/1.3 Nunito;color:#fff">${o}</span></div>`).join('')}</div>`;
  const pills = `<div style="display:flex;justify-content:space-around;gap:6px;background:#fff7dc;border:2px solid #f3d27a;border-radius:16px;padding:5px 8px;align-items:center">${[['#1e88e5', 'headphones', 'Listening'], ['#43a047', 'mic', 'Speaking'], ['#7b3fb0', 'book', 'Reading'], ['#fb8c00', 'pencil', 'Writing']].map(([c, n, t]) => `<span style="display:flex;gap:5px;align-items:center;font:700 11.5px Fredoka;color:#26323d;text-transform:uppercase"><span style="width:24px;height:24px;border-radius:50%;background:${c};display:inline-flex;align-items:center;justify-content:center">${L.icon(n, 15)}</span>${t}</span>`).join('<span style="color:#bbb">|</span>')}<span style="background:#14452c;color:#ffd400;font:700 11px Fredoka;text-transform:uppercase;padding:4px 9px;border-radius:9px">+ Confidence Building</span></div>`;
  return page(`${board(doodles)}${desk(54)}${at(d.deco || '', '')}
   <div class="in" style="padding:6px 14px 10px;gap:8px">${head}
     ${panel('Listening', '#1e88e5', wi('headphones'), d.listening)}
     ${panel('Speaking', '#43a047', wi('mic'), d.speaking)}
     ${panel('Reading', '#7b3fb0', wi('book'), d.reading)}
     ${panel('Writing', '#fb8c00', wi('pencil'), d.writing)}
     ${special}${out}${d.noPills ? '' : pills}</div>${at(d.kid || '', 'right:10px;top:70px')}`);
}

const weeks = [];
weeks.push(weekC({
  logo: true, t1: 'Week 1&ndash;2', t2: 'Sentence Power,', t3: 'Vocabulary &amp; Pronunciation Boost', t2size: 30, outBg: '#14452c',
  kid: C.boy1({ size: 110, armL: 'up', shirt: '#1e88e5' }),
  listening: ['Audio clips about hobbies, sports and free time', 'Spot word stress and linking sounds in short dialogues', 'Minimal pairs: ship / sheep, bad / bed, live / leave'],
  speaking: ['Talk about hobbies, favourite things and opinions using &ldquo;because&rdquo;', 'Tongue twisters and pronunciation drills (-ed endings, word stress)', 'Ask and answer questions in pairs (do / does)'],
  reading: ['Short passages: find context clues and synonyms', 'Vocabulary builder: prefixes and suffixes (un-, re-, -ful, -less)', 'Compound words: match and build'],
  writing: ['Join ideas with and, but, because and so', 'Write a 5&ndash;7 sentence paragraph with a topic sentence', 'Fill in the blanks: articles, prepositions and linking words'],
  special: [L.icon('starShape', 34), 'End Of Week 2:', 'Speaking activity + star points for homework &amp; participation'],
  outcomes: ['Build longer sentences with and, but, because and so', 'Grow vocabulary with prefixes, suffixes and synonyms', 'Say minimal pairs, word stress and silent letters (knife, lamb) clearly', 'Write a clear paragraph with a topic sentence and supporting details'],
}));
weeks.push(weekC({
  t1: 'Week 3&ndash;4', t2: 'Tense Time &ndash;', t3: 'Present, Past, Future', t2size: 36, outBg: '#3d1d63',
  kid: C.girl3({ size: 110, armR: 'up', shirt: '#1e88e5' }),
  listening: ['Listen to tense-based stories and spot time clues (yesterday, now, tomorrow)', 'Match actions to the right tense from audio'],
  speaking: ['Speak in all three tenses using guided prompts', 'Share a short story using past, present and future', 'Role-play: &ldquo;What did you do yesterday? What will you do tomorrow?&rdquo;'],
  reading: ['Read and sort verbs by tense (regular and irregular past forms)', 'Identify sentence structure in stories'],
  writing: ['Write one paragraph in each tense (present, past, future)', 'Write a &ldquo;My Weekend Diary&rdquo; using different tenses'],
  special: [L.icon('chat', 40), 'Week 4:', 'Speaking &amp; writing review + detailed WhatsApp feedback sent to parents'],
  outcomes: ['Use present simple and continuous, past simple and future (will / going to) correctly', 'Tell a short story about a weekend using all 3 tenses', 'Change verbs to the correct tense form while speaking', 'Write 3 separate paragraphs describing past, present and future events'],
}));
weeks.push(weekC({
  t1: 'Week 5&ndash;6', t2: 'Build Fluency &amp;', t3: 'Creative Thinking', t2size: 38, outBg: '#1b3f78',
  kid: C.boy2({ size: 110, armL: 'up', shirt: '#1e88e5' }),
  listening: ['Conversational dialogues with idioms and expressions', 'Identify and guess the meanings of common idioms', 'Watch a short YouTube clip and note the main idea'],
  speaking: ['Act out real-life situations: ordering food, giving directions', 'Short debates on fun topics: &ldquo;Mobile phones for kids &mdash; Yes or No?&rdquo;', '30-second &ldquo;Just A Minute&rdquo; speaking challenge'],
  reading: ['Comprehension passages with questions', 'Short stories with idioms and figurative language'],
  writing: ['Creative writing: a story using at least 2 idioms', 'Write a dialogue between two characters using proper punctuation'],
  special: [L.icon('cake', 40), 'Idiom Corner:', 'Piece of cake, break a leg &ndash; learn them by acting them out'],
  outcomes: ['Understand and use 5&ndash;6 common idioms like &ldquo;piece of cake&rdquo; and &ldquo;break a leg&rdquo;', 'Speak for 30 seconds continuously on a given topic', 'Role-play real-life conversations without reading from paper', 'Write a creative story with proper dialogue punctuation'],
}));
weeks.push(weekC({
  t1: 'Week 7&ndash;8', t2: 'Advanced Communication &amp;', t3: 'Final Showcase', t2size: 32, outBg: '#0f3a78',
  kid: C.boy3({ size: 110, armR: 'up', shirt: '#1e88e5' }),
  listening: ['Listen to kid-friendly speeches and podcasts and take notes', 'Identify main ideas and supporting points'],
  speaking: ['Group discussions on age-appropriate topics', 'Final project: record a 1-minute video speech on &ldquo;My Dream Job&rdquo; or &ldquo;A Person Who Inspires Me&rdquo;', 'Best 3 videos get a &ldquo;Star Speaker&rdquo; E-Certificate'],
  reading: ['Moderate-length articles and stories', 'Analyse structure, tone and theme'],
  writing: ['Write a short essay: introduction, body, conclusion', 'Opinion paragraph: &ldquo;Should Homework Be Banned?&rdquo;', 'Final project: create a mini story booklet with illustrations'],
  special: [L.icon('certificate', 40), 'Week 8:', 'Final speaking &amp; writing review + Certificate of Completion'],
  outcomes: ['Deliver a 1-minute speech on camera with confidence', 'Take notes and find the main idea of a short speech or podcast', 'Write a structured 3-paragraph essay with an introduction and conclusion', 'Express and defend an opinion in group discussions and writing'],
}));

module.exports = () => [cover(), info(), ...weeks, whyPage('teen')];
