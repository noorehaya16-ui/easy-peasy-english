const { L, ul, pn, rib, logo, at, page, doc } = require('./common.js');
const C = L.CAST;
const fs = require('fs');

const lv = {
  pre: {
    name: 'Pre A1', cefr: 'Pre A1', cam: 'Starters', weeks: '12 Weeks', col: '#d81b60', dark: '#ad1457',
    bg: 'linear-gradient(#8fd3f7 0%,#dff3fc 22%,#a7d96a 23%,#8cc84f 100%)', next: 'A1',
    kids: [C.boy2({ size: 84, armL: 'up' }), C.girl1({ size: 84, armR: 'up' })],
    can: [['headphones', 'Listening', 'I can understand simple words, songs and 2&ndash;3 step classroom instructions.'],
      ['mic', 'Speaking', 'I can greet, say my name and ask for things politely in short sentences.'],
      ['book', 'Reading', 'I can recognise letters, sounds and simple picture words.'],
      ['pencil', 'Writing', 'I can trace letters and shapes with a steady hand.']],
    beyond: ['Listening carefully and taking turns', 'Speaking up with confidence', 'Fine motor control for writing', 'Curiosity and joy in learning'],
    check: ['Weekly 1-minute progress video for parents', 'Phonics sound check every 2 weeks', 'Week 12: 30-second &ldquo;Show &amp; Tell&rdquo;'],
  },
  a1: {
    name: 'A1', cefr: 'A1', cam: 'Movers', weeks: '8 Weeks', col: '#1e5bb8', dark: '#12408a',
    bg: 'linear-gradient(#cfe9fb,#eaf6ff 45%,#fff)', next: 'A2',
    kids: [C.boy1({ size: 84, armL: 'up' }), C.girl2({ size: 84, armR: 'up' })],
    can: [['headphones', 'Listening', 'I can understand familiar words and short, slow talk about family, home and my day.'],
      ['mic', 'Speaking', 'I can introduce my family, ask and answer simple questions and count things.'],
      ['book', 'Reading', 'I can read short, simple sentences and stories with picture help.'],
      ['pencil', 'Writing', 'I can write short sentences and a simple story with capitals and full stops.']],
    beyond: ['Working with a partner', 'Creative storytelling', 'Presenting in front of a group', 'Learning from feedback'],
    check: ['Mid-term assessment at the end of Week 4', 'Final assessment at the end of Week 8', 'Weekly parent feedback', 'Practice tasks: listen and tick, read and match, picture stories'],
  },
  a2: {
    name: 'A2', cefr: 'A2', cam: 'Flyers', weeks: '8 Weeks', col: '#2e7d4f', dark: '#1b5e3a',
    bg: 'linear-gradient(#fff3d1,#fde9b9)', next: 'B1',
    kids: [C.boy3({ size: 84, armL: 'up', shirt: '#1e88e5' }), C.girl3({ size: 84, armR: 'up' })],
    can: [['headphones', 'Listening', 'I can follow the main points of clear, simple talks, stories and conversations.'],
      ['mic', 'Speaking', 'I can talk about the past, present and future and give a simple opinion.'],
      ['book', 'Reading', 'I can understand short articles and stories and find the main idea.'],
      ['pencil', 'Writing', 'I can write connected paragraphs and a short essay with an introduction and conclusion.']],
    beyond: ['Critical thinking through debates', 'Public speaking on camera', 'Checking and improving my own writing', 'Note-taking from listening'],
    check: ['Week 4 and Week 8 speaking and writing reviews', '1-to-1 written feedback', 'Review focus: fluency, accuracy, vocabulary, pronunciation', 'Every Sunday: WhatsApp voice note for parents'],
  },
};

function build(k) {
  const d = lv[k];
  const steps = ['Pre A1', 'A1', 'A2', 'B1'];
  const ladder = `<div style="display:flex;align-items:flex-end;justify-content:center;gap:8px;margin-top:6px">${steps.map((s, i) => {
    const cur = s === d.name, nxt = s === d.next;
    return `<div style="text-align:center"><div style="width:96px;height:${46 + i * 18}px;border-radius:10px 10px 0 0;background:${cur ? d.col : nxt ? '#fdd835' : '#e0e0e0'};color:${cur ? '#fff' : '#37474f'};font:700 18px/1 Fredoka;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 0 rgba(0,0,0,.15)">${s}</div><div style="font:800 11px Nunito;color:#26323d;margin-top:3px">${cur ? 'This Course' : nxt ? 'Next Step' : '&nbsp;'}</div></div>`;
  }).join('')}</div>`;
  const row = ([ic, name, t]) => `<div style="display:flex;gap:10px;align-items:center;border-bottom:2px dotted ${d.col}44;padding:7px 0"><div style="flex:none;width:44px;height:44px;border-radius:50%;background:${d.col};display:flex;align-items:center;justify-content:center">${L.icon(ic, 26).replace('<svg', '<svg')}</div><div><div style="font:700 15px/1 Fredoka;color:${d.col};text-transform:uppercase">${name}</div><div style="font:700 13px/1.3 Nunito;color:#26323d;margin-top:2px">${t}</div></div></div>`;
  const badge = (t, v) => `<div style="flex:1;background:#fff;border:2.5px solid ${d.col};border-radius:14px;text-align:center;padding:6px 4px"><div style="font:700 11px Fredoka;color:${d.col};text-transform:uppercase">${t}</div><div style="font:700 20px/1.1 Fredoka;color:#26323d">${v}</div></div>`;
  const inner = `<div class="bg" style="background:${d.bg}"></div>
    ${k === 'pre' ? at(L.rainbow(200), 'left:200px;top:-6px') : ''}
    <div class="in" style="padding-top:10px;gap:10px">
      <div style="margin:34px 70px 0">${rib('Aligned With International Standards', '', d.col, d.dark).replace('class="big"', 'class="big" style="font-size:25px"')}</div>
      <div style="display:flex;gap:10px">${badge('CEFR Level', d.cefr)}${badge('Similar Cambridge Level', d.cam)}${badge('Course Length', d.weeks)}</div>
      ${pn('What Your Child Can Do By The End', d.col, d.can.map(row).join(''), { style: 'padding:8px 12px 4px' })}
      <div class="grid" style="grid-template-columns:1fr 1fr">
        ${pn('Skills Beyond English', '#7b3fb0', ul(d.beyond), { tint: '#faf6fd' })}
        ${pn('How Progress Is Checked', '#fb8c00', ul(d.check), { tint: '#fff8ee' })}</div>
      ${pn('Your Child&rsquo;s Learning Path', '#43a047', ladder, { cls: 'c', tint: '#f3faf0', style: 'padding-bottom:8px' })}
      <div style="font:700 11px/1.3 Nunito;color:#37474f;text-align:center;margin-top:-2px">CEFR and Cambridge levels are used as a level guide only.</div>
    </div>${at(d.kids[0], 'left:-2px;top:20px')}${at(d.kids[1], 'right:-2px;top:20px')}`;
  return page(inner);
}

const out = process.argv[2];
for (const k of ['pre', 'a1', 'a2']) {
  const html = doc([build(k)], 'Intl').replace('</style>', 'body{zoom:1.1667}.page{margin:0}</style>');
  fs.writeFileSync(`${out}/intl-${k}.html`, html);
}
