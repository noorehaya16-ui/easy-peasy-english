/* Easy Peasy Mascot: Peasy, the talking 3D guide. Needs three.min.js (MIT). */
(function(){
const ROOT=document.getElementById('epe-pz');
if(!ROOT||!document.getElementById('epe-pz-stage'))return;
const CFG={base:ROOT.getAttribute('data-base')||'',ver:ROOT.getAttribute('data-ver')||''};
['c','bub'].forEach(id=>{const e=document.getElementById('epe-pz-'+id);if(e&&e.parentNode!==document.body)document.body.appendChild(e)});

const LINES={"ur": {"src": "ur.mp3", "words": [["Assalam", 0.137], ["o", 0.44], ["Alaikum", 0.507], ["dosto!", 0.84], ["Main", 1.76], ["hoon", 1.92], ["Peasy…", 2.16], ["aur", 2.88], ["Easy", 3.2], ["Peasy", 3.52], ["English", 3.8], ["mein", 4.16], ["aap ka", 4.44], ["dil", 4.96], ["se", 5.2], ["khush", 5.38], ["aamdeed!", 5.6], ["Yahan", 6.56], ["bachay", 7], ["aur", 7.52], ["baray,", 7.68], ["live", 8.32], ["classes", 8.64], ["mein", 9.08], ["maze", 9.4], ["maze", 9.68], ["se", 9.96], ["English", 10.053], ["seekhte", 10.36], ["hain.", 10.72], ["To", 11.269], ["der", 11.44], ["kis", 11.68], ["baat", 11.88], ["ki?", 12.12], ["Aaj", 12.64], ["hi", 12.853], ["enroll", 12.96], ["kijiye!", 13.32]]}, "en": {"src": "en.mp3", "words": [["Hi", 0.16], ["friends!", 0.4], ["I'm", 1.12], ["Peasy…", 1.44], ["and", 2.36], ["welcome", 2.72], ["to", 3.08], ["Easy", 3.28], ["Peasy", 3.68], ["English!", 4.16], ["Here,", 5.296], ["kids", 5.8], ["and", 6], ["adults", 6.24], ["learn", 6.56], ["English", 6.8], ["in", 7.32], ["fun,", 7.52], ["live", 8.16], ["classes.", 8.4], ["So", 9.36], ["what", 9.6], ["are", 9.72], ["you", 9.84], ["waiting", 10.08], ["for?", 10.32], ["Enroll", 10.88], ["today!", 11.44]]}, "tour": {"src": "tour.mp3", "words": [["Chaliye,", 0], ["main", 0.48], ["aap", 0.74], ["ko", 0.96], ["sab", 1.11], ["dikhati", 1.33], ["hoon!", 1.75], ["Yahan", 2.5], ["se", 2.77], ["enroll", 2.91], ["karein,", 3.22], ["ya", 3.88], ["pehle", 4.02], ["trial", 4.29], ["class", 4.56], ["book", 4.83], ["karein.", 5.06], ["Har", 5.87], ["class", 6.19], ["live,", 6.66], ["teacher", 7.42], ["ke", 7.77], ["saath,", 7.9], ["ek", 8.49], ["group", 8.67], ["mein", 9.03], ["sirf", 9.33], ["das", 9.64], ["students.", 9.88], ["Bachcha", 10.92], ["English", 11.32], ["bolne", 11.72], ["se", 12.03], ["ghabrata", 12.18], ["hai?", 12.63], ["Pre", 13.34], ["A1,", 13.7], ["teen", 14.34], ["se", 14.62], ["paanch", 14.8], ["saal:", 15.19], ["khel", 15.54], ["khel", 15.82], ["mein", 16.1], ["bolna", 16.39], ["aur", 16.73], ["phonics.", 16.96], ["Teen", 17.72], ["maheene.", 17.9], ["School", 18.63], ["mein", 19.04], ["parhta", 19.33], ["hai,", 19.73], ["par", 20.03], ["bol", 20.26], ["nahi", 20.49], ["pata?", 20.78], ["A1,", 21.57], ["chhe", 21.86], ["se", 22.23], ["nau", 22.45], ["saal:", 22.75], ["speaking", 23.52], ["aur", 24.01], ["creative", 24.23], ["writing.", 24.72], ["Do", 25.47], ["maheene.", 25.61], ["Jumle", 26.45], ["nahi", 26.8], ["bante,", 27.1], ["essay", 27.51], ["mushkil", 27.87], ["lagta", 28.34], ["hai?", 28.69], ["A2,", 29.4], ["das", 30.08], ["se", 30.31], ["terah", 30.48], ["saal.", 30.82], ["Do", 31.42], ["maheene.", 31.57], ["English", 32.42], ["samajh", 32.91], ["nahi", 33.34], ["aati,", 33.65], ["ya", 34.01], ["bolni", 34.2], ["nahi", 34.57], ["aati?", 34.87], ["Basic", 35.6], ["English,", 35.95], ["A1", 36.76], ["aur", 36.96], ["A2", 37.22], ["level,", 37.41], ["teen", 37.87], ["maheene.", 38.2], ["Bol", 39.21], ["to", 39.48], ["lete", 39.68], ["hain,", 40.01], ["par", 40.41], ["atak", 40.67], ["atak", 41.01], ["kar?", 41.34], ["Spoken", 41.98], ["English,", 42.49], ["B1", 43.14], ["aur", 43.36], ["B2", 43.65], ["level,", 43.87], ["do", 44.38], ["maheene.", 44.6], ["Band", 45.66], ["score", 45.93], ["ki", 46.25], ["fikr?", 46.42], ["Chhe", 47.06], ["hafte", 47.37], ["ka", 47.74], ["IELTS,", 47.93], ["one", 48.36], ["on", 48.61], ["one.", 48.8], ["Meetings", 49.45], ["aur", 49.93], ["emails", 50.15], ["ke", 50.53], ["liye", 50.69], ["Business", 50.96], ["English,", 51.44], ["sirf", 51.93], ["one", 52.19], ["on", 52.41], ["one.", 52.57], ["Group", 53.2], ["mein", 53.52], ["jhijhak?", 53.78], ["Apna", 54.55], ["teacher,", 54.82], ["aap", 55.56], ["ke", 55.77], ["time", 55.93], ["par,", 56.19], ["har", 56.46], ["umar", 56.67], ["ke", 56.93], ["liye.", 57.09], ["Ghar", 57.74], ["par", 58.06], ["WordPower", 58.31], ["aur", 58.95], ["Games", 59.21], ["se", 59.59], ["practice!", 59.78], ["To", 60.74], ["abhi", 60.9], ["trial", 61.16], ["class", 61.48], ["book", 61.8], ["karein,", 62.06], ["ya", 62.48], ["aaj", 62.64], ["hi", 62.85], ["enroll", 63.01], ["kijiye!", 63.38]]}};
LINES.tour_en={"src":"tour-en.mp3","words":[["Come",0.07],["on,",0.32],["let",0.52],["me",0.72],["show",0.89],["you",1.13],["around!",1.33],["Enrol",2.26],["from",2.62],["here,",2.93],["or",3.65],["book",3.83],["a",4.1],["trial",4.23],["class",4.55],["first.",4.86],["Every",5.9],["class",6.2],["is",6.5],["live,",6.67],["with",6.97],["a",7.22],["teacher,",7.35],["and",7.78],["only",7.99],["ten",8.25],["students",8.46],["in",8.89],["a",9.06],["group.",9.19],["Is",10.42],["your",10.62],["child",10.91],["shy",11.26],["to",11.5],["speak",11.7],["English?",12.05],["Pre",12.54],["A1,",12.78],["ages",13.03],["three",13.33],["to",13.67],["five:",13.87],["speaking",14.21],["through",14.71],["games,",15.15],["and",15.54],["phonics.",15.79],["Three",16.28],["months.",16.63],["Studies",18.1],["English",18.55],["at",19.0],["school,",19.2],["but",19.64],["can't",19.89],["speak",20.24],["it?",20.59],["A1,",20.84],["ages",21.09],["six",21.38],["to",21.63],["nine:",21.83],["speaking",22.18],["and",22.68],["creative",22.93],["writing.",23.42],["Two",23.92],["months.",24.17],["Can't",25.57],["make",25.93],["sentences,",26.25],["and",26.88],["essays",27.14],["feel",27.56],["hard?",27.87],["A2,",28.24],["ages",28.5],["ten",28.81],["to",29.07],["thirteen.",29.28],["Two",29.86],["months.",30.12],["Can't",31.48],["understand",31.86],["or",32.5],["speak",32.72],["English?",33.09],["Basic",33.63],["English,",34.01],["A1",34.55],["and",34.76],["A2",35.03],["level.",35.25],["Three",35.68],["months.",36.06],["You",37.41],["can",37.66],["speak,",37.91],["but",38.31],["you",38.56],["get",38.81],["stuck?",39.05],["Spoken",39.45],["English,",39.85],["B1",40.35],["and",40.55],["B2",40.79],["level.",40.99],["Two",41.39],["months.",41.64],["Worried",42.88],["about",43.29],["your",43.62],["band",43.89],["score?",44.17],["Six-week",44.54],["IELTS,",45.0],["one",45.37],["on",45.6],["one.",45.78],["For",46.8],["meetings",47.04],["and",47.52],["emails:",47.76],["Business",48.2],["English,",48.68],["one",49.16],["on",49.4],["one",49.59],["only.",49.84],["Shy",50.92],["in",51.13],["a",51.31],["group?",51.44],["Your",51.79],["own",52.06],["teacher,",52.28],["at",52.72],["your",52.89],["time,",53.16],["for",53.46],["every",53.68],["age.",53.99],["Practise",54.93],["at",55.34],["home",55.5],["with",55.75],["WordPower",55.99],["and",56.44],["Games!",56.64],["So",57.62],["book",57.81],["a",58.1],["trial",58.24],["class",58.58],["now,",58.91],["or",59.2],["enrol",59.39],["today!",59.73]]};
const STEPS_UR=[{t:0,el:'stage'},{t:2.5,el:'b-demo'},{t:3.88,el:'b-trial'},{t:5.87,el:'c-live'},{t:10.92,el:'c-prea1'},{t:18.63,el:'c-a1'},{t:26.45,el:'c-a2'},{t:32.42,el:'c-basic'},{t:39.21,el:'c-spoken'},{t:45.66,el:'c-ielts'},{t:49.45,el:'c-biz'},{t:53.2,el:'c-one'},{t:57.74,el:'c-word'},{t:60.74,el:'b-trial2'}];
const STEPS_EN=[{t:0,el:'stage'},{t:2.22,el:'b-demo'},{t:3.58,el:'b-trial'},{t:5.74,el:'c-live'},{t:10.13,el:'c-prea1'},{t:17.82,el:'c-a1'},{t:25.35,el:'c-a2'},{t:31.26,el:'c-basic'},{t:37.21,el:'c-spoken'},{t:42.74,el:'c-ielts'},{t:46.65,el:'c-biz'},{t:50.77,el:'c-one'},{t:54.84,el:'c-word'},{t:57.51,el:'b-trial2'}];
const isTour=t=>t.indexOf('tour')===0,tourTrack=()=>lang==='en'&&LINES.tour_en?'tour_en':'tour',steps=()=>track==='tour_en'?STEPS_EN:STEPS_UR;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=id=>document.getElementById('epe-pz-'+id);
const audio=$('a'),bub=$('bub'),stage=$('stage');
let userAt=-1e9,bringAt=-1e9,scrollGoal=null,lastY=-1,stuck=0,lang='ur',mode='home',track='ur',spans=[],phr=[],shown=-1,jumpAt=-1e9,step=-1,hlEl=null;
let actx=null,an=null,buf=null;

function hint(){bub.innerHTML='<small>'+(lang==='ur'?'Salam! Mujhe tap karein ya Suniye dabayen':'Hi! Tap me or press Listen')+'</small>';spans=[];shown=-1}
function setIcons(){
  labels();
  const pl=!audio.paused;
  [['play',!isTour(track)],['tour',isTour(track)]].forEach(([id,mine])=>{const b=$(id);b.querySelector('.ico').innerHTML=pl&&mine?'<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>':'<path d="M7 4l13 8-13 8z"/>';b.querySelector('span').textContent=pl&&mine?'Pause':id==='play'?(lang==='ur'?'Suniye':'Listen'):(lang==='ur'?'Sab Dikhao':'Show Me Around')});
}
let segEnd=null,auto=false,autoN=0,autoEnd=-1e9,lastAct=performance.now();
['mousemove','wheel','touchstart','keydown','pointerdown'].forEach(ev=>addEventListener(ev,e=>{lastAct=performance.now();
  if(auto&&ev!=='mousemove'&&!(e.target.closest&&e.target.closest('.tourbar,.ctl'))&&!(ev==='pointerdown'&&onPeasy(e.clientX,e.clientY))){audio.pause();stopTour();scrollGoal=null;hint();setIcons()}},{passive:true,capture:true}));
async function soundOn(){await unlock();audio.muted=false;auto=false;tourbar()}
setInterval(async()=>{const now=performance.now();
  if(auto||autoN>=2||mode!=='home'||!audio.paused||document.hidden||now-lastAct<12000||now-autoEnd<25000)return;
  autoN++;const t=tourTrack();if(track!==t)load(t);audio.currentTime=0;segEnd=null;mode='tour';step=-1;shown=-1;auto=true;
  const act=navigator.userActivation&&navigator.userActivation.hasBeenActive;audio.muted=!act;tourbar();
  try{if(act)await unlock();await audio.play()}catch(e){audio.muted=true;try{await audio.play()}catch(e2){auto=false;stopTour()}}tourbar();setIcons()},1000);
const SAY_ICO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
document.querySelectorAll('#epe-pz .card').forEach(c=>{const b=document.createElement('button');b.type='button';b.className='say';b.innerHTML=SAY_ICO+'<span>Suniye</span>';c.appendChild(b);c.classList.add('can-say')});
async function playSeg(id){
  audio.muted=false;auto=false;
  if(id==='epe-pz-c-games')id='epe-pz-c-word';
  await unlock();const t=tourTrack();if(track!==t)load(t);
  const ST=steps(),k=ST.findIndex(x=>'epe-pz-'+x.el===id);if(k<0)return;
  audio.pause();if(audio.readyState<1)await new Promise(r=>{audio.addEventListener('loadedmetadata',r,{once:true});setTimeout(r,3000)});
  if(hlEl)hlEl.classList.remove('hl');hlEl=null;
  audio.currentTime=ST[k].t;segEnd=ST[k+1]?ST[k+1].t-.05:null;mode='tour';step=-1;shown=-1;userAt=performance.now();tourbar();
  try{await audio.play()}catch(e){}
}
document.addEventListener('click',e=>{const c=e.target.closest('#epe-pz .card');if(!c||(e.target.closest('a,button')&&!e.target.closest('.say')))return;e.preventDefault();e.stopPropagation();playSeg(c.id)},true);
setInterval(()=>{if(segEnd!=null&&!audio.paused&&audio.currentTime>=segEnd){segEnd=null;audio.pause();setTimeout(()=>{if(audio.paused&&segEnd==null){stopTour();hint();setIcons()}},1800)}},40);
function labels(){const u=lang==='ur';$('tb-snd').querySelector('span').textContent=u?'Awaz Chalayen':'Sound On';document.querySelectorAll('#epe-pz .card .say span').forEach(x=>x.textContent=u?'Suniye':'Listen');$('re').querySelector('span').textContent=u?'Shuru Se':'Start Again';$('tb-re').querySelector('span').textContent=u?'Shuru Se':'Start Again';$('tb-x').querySelector('span').textContent=u?'Band Karein':'Stop'}
let tbOn=false,sndOn=null;function tourbar(){const on=mode==='tour';if(on!==tbOn){tbOn=on;$('tb').classList.toggle('on',on)}const m=on&&audio.muted;if(m!==sndOn){sndOn=m;$('tb-snd').hidden=!m}}
function load(t){
  track=t;audio.pause();audio.src=CFG.base+LINES[t].src+(CFG.ver?'?v='+CFG.ver:'');audio.load();
  const w=LINES[t].words;phr=[];let cur=[];w.forEach((x,i)=>{cur.push(i);if(/[!.,?…]$/.test(x[0])&&(cur.length>2||/[.?!]$/.test(x[0])&&w[i+1]&&w[i+1][1]-x[1]>.5)||i===w.length-1){phr.push(cur);cur=[]}});
}
function setLang(l){lang=l;$('l-ur').setAttribute('aria-pressed',l==='ur');$('l-en').setAttribute('aria-pressed',l==='en');stopTour();load(l);hint();setIcons()}
async function unlock(){
  try{if(!actx){const C=window.AudioContext||window.webkitAudioContext;if(C){actx=new C();const s=actx.createMediaElementSource(audio);an=actx.createAnalyser();an.fftSize=1024;buf=new Uint8Array(an.fftSize);s.connect(an);an.connect(actx.destination)}}
  if(actx&&actx.state==='suspended')await actx.resume()}catch(e){an=null}
}
async function toggle(t){
  segEnd=null;audio.muted=false;auto=false;await unlock();
  if(track!==t){if(!isTour(t))stopTour();load(t)}
  if(audio.paused){if(audio.ended||audio.currentTime>=(audio.duration||1e9)-.05)audio.currentTime=0;if(isTour(t)){mode='tour';step=-1;tourbar()}try{await audio.play()}catch(e){}}
  else audio.pause();
}
function jump(y){window.scrollTo({top:y,left:0,behavior:'instant'})}
function bring(el){if(el===stage&&visible(stage.getBoundingClientRect()))return;const r=el.getBoundingClientRect(),small=innerWidth<700;let top=scrollY+r.top+r.height/2-innerHeight*(small?.55:.5);top=Math.max(0,Math.min(document.documentElement.scrollHeight-innerHeight,top));scrollGoal=top;stuck=0;lastY=-1;bringAt=performance.now()}
['wheel','touchstart','keydown'].forEach(ev=>addEventListener(ev,e=>{if(ev==='keydown'&&!/Arrow|Page|Home|End|Space/.test(e.code))return;userAt=performance.now();scrollGoal=null},{passive:true}));
function stopTour(){if(auto){auto=false;autoEnd=performance.now();audio.muted=false}mode='home';step=-1;if(hlEl)hlEl.classList.remove('hl');hlEl=null;tourbar()}
$('l-ur').onclick=()=>setLang('ur');$('l-en').onclick=()=>setLang('en');
$('play').onclick=()=>toggle(lang);$('tour').onclick=()=>toggle(tourTrack());
$('re').onclick=restart;$('tb-re').onclick=restart;$('tb-snd').onclick=soundOn;$('tb-x').onclick=()=>{segEnd=null;audio.pause();stopTour();scrollGoal=null;hint();setIcons()};
async function restart(){segEnd=null;if(audio.muted){audio.muted=false;auto=false}await unlock();const t=isTour(track)?tourTrack():lang;if(track!==t)load(t);audio.pause();audio.currentTime=0;if(isTour(t)){if(hlEl)hlEl.classList.remove('hl');hlEl=null;mode='tour';step=-1}shown=-1;try{await audio.play()}catch(e){}}
audio.onplay=audio.onpause=setIcons;
audio.onended=()=>{setIcons();setTimeout(()=>{if(audio.paused){if(isTour(track))stopTour();hint()}},2500)};
load('ur');hint();setIcons();

function curWord(){const t=audio.currentTime,w=LINES[track].words;let i=-1;for(let k=0;k<w.length;k++)if(t>=w[k][1])i=k;return i}
function showPhrase(wi){const k=phr.findIndex(a=>a.includes(wi));if(k<0||k===shown)return;shown=k;const w=LINES[track].words;bub.innerHTML=phr[k].map(i=>'<span data-i="'+i+'">'+w[i][0]+'</span>').join(' ');spans=[...bub.querySelectorAll('span')];if(mode!=='tour')jumpAt=performance.now()}
function level(){
  if(audio.paused)return 0;
  if(an){an.getByteTimeDomainData(buf);let s=0;for(let i=0;i<buf.length;i++){const v=(buf[i]-128)/128;s+=v*v}const r=Math.min(1,Math.sqrt(s/buf.length)*4.5);if(r>.01)return r}
  return curWord()>=0?.45+.35*Math.abs(Math.sin(audio.currentTime*18)):0;
}

// where Peasy should be, in screen pixels
const pos={x:innerWidth*.7,y:innerHeight*.5,s:200},goal={x:0,y:0,s:200,tx:null,ty:null,side:1};
function visible(r){return r.bottom>80&&r.top<innerHeight-80}
function plan(){
  const vw=innerWidth,vh=innerHeight,small=vw<700;
  if(mode==='tour'&&hlEl&&hlEl!==stage){
    const r=hlEl.getBoundingClientRect(),s=small?130:Math.min(210,vw*.2);
    let x,y,side;
    if(small){x=Math.min(vw-s*.38,r.right-s*.2);y=r.top-s*.28;side=-1}
    else if(r.left>s*.9){x=r.left-s*.42;y=r.top+r.height/2;side=1}
    else{x=r.right+s*.42;y=r.top+r.height/2;side=-1}
    Object.assign(goal,{x,y,s,tx:r.left+r.width/2,ty:r.top+r.height/2,side});
  }else{
    const r=stage.getBoundingClientRect();
    if(visible(r)){const s=Math.min(r.width*.62,r.height*.62,330);Object.assign(goal,{x:r.left+r.width/2,y:r.top+r.height*.45,s,tx:null,ty:null})}
    else{const s=small?96:120;Object.assign(goal,{x:vw-s*.55,y:vh-s*.62,s,tx:null,ty:null})}
  }
  goal.x=Math.max(goal.s*.4,Math.min(vw-goal.s*.4,goal.x));goal.y=Math.max(goal.s*.7,Math.min(vh-goal.s*.5,goal.y));
}
function placeBubble(){
  const w=bub.offsetWidth,h=bub.offsetHeight;
  let l=pos.x-w/2,t=pos.y-pos.s*.6-h-10,below=false;
  l=Math.max(8,Math.min(innerWidth-w-8,l));if(t<8){t=Math.min(innerHeight-h-8,pos.y+pos.s*.5);below=true}
  bub.classList.toggle('below',below);
  bub.style.transform='translate('+Math.round(l)+'px,'+Math.round(t)+'px)';bub.style.setProperty('--tail',Math.max(16,Math.min(w-16,pos.x-l))+'px');
}
document.addEventListener('click',e=>{const l=e.target.closest('a,button');if(!l||l.closest('.ctl,.tourbar')||onPeasy(e.clientX,e.clientY))return;audio.pause();if(mode==='tour'){stopTour();scrollGoal=null}hint()});
function onPeasy(x,y){return Math.hypot(x-pos.x,(y-pos.y)*0.8)<pos.s*.42}
document.addEventListener('click',e=>{
  if(!onPeasy(e.clientX,e.clientY)||e.target.closest('.ctl'))return;
  e.preventDefault();e.stopPropagation();
  if(performance.now()-jumpAt>950)jumpAt=performance.now();
  if(audio.muted&&!audio.paused){soundOn();return}
  if(mode==='tour')toggle(track);
  else if(visible(stage.getBoundingClientRect()))toggle(isTour(track)?lang:track);
  else toggle(tourTrack());
},true);
document.addEventListener('pointermove',e=>{const near=onPeasy(e.clientX,e.clientY)&&!e.target.closest('.ctl');document.documentElement.style.cursor=near?'pointer':''});
setTimeout(()=>{jumpAt=performance.now()},900);
setInterval(()=>{if(audio.paused&&mode==='home'&&performance.now()-jumpAt>3500)jumpAt=performance.now()},5000);

// ---------- 3D ----------
let R=null;try{R=window.THREE&&new THREE.WebGLRenderer({canvas:$('c'),antialias:true,alpha:true})}catch(e){R=null}
const T={};
if(R){
R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=THREE.sRGBEncoding;
const S=new THREE.Scene();T.S=S;
const cam=new THREE.OrthographicCamera(0,1,0,-1,-3000,3000);cam.position.z=1000;T.cam=cam;
S.add(new THREE.HemisphereLight(0xffffff,0xf3c6d8,.78));
const dl=new THREE.DirectionalLight(0xffffff,.8);dl.position.set(.4,.7,1);S.add(dl);
const dl2=new THREE.DirectionalLight(0xffb3d1,.35);dl2.position.set(-1,.3,-.5);S.add(dl2);
const M=c=>{const m=new THREE.MeshStandardMaterial({color:c,roughness:.5,metalness:0});m.color.convertSRGBToLinear();return m};

const peasy=new THREE.Group();S.add(peasy);T.peasy=peasy;
const rig=new THREE.Group();peasy.add(rig);T.rig=rig;
// head
const head=new THREE.Group();head.position.y=.72;rig.add(head);T.head=head;
head.add(new THREE.Mesh(new THREE.SphereGeometry(.68,40,32),M(0xe07aa8)));
const N=reduce?700:1300,fur=new THREE.InstancedMesh(new THREE.SphereGeometry(.075,8,6),new THREE.MeshStandardMaterial({roughness:.9}),N);
const d=new THREE.Object3D(),col=new THREE.Color(),cT=new THREE.Color(0xf7a8cb),cB=new THREE.Color(0xb24f98),cW=new THREE.Color(0xffd3e6);let n=0;
for(let i=0;i<N*1.7&&n<N;i++){const y=1-(i+.5)/(N*1.7)*2,r=Math.sqrt(1-y*y),th=i*2.39996,v=new THREE.Vector3(Math.cos(th)*r,y,Math.sin(th)*r);
  if(v.z>.5&&v.y>-.7&&v.y<.6&&Math.abs(v.x)<.8)continue;
  d.position.copy(v).multiplyScalar(.67+Math.random()*.03);const s=.8+Math.random()*.5;d.scale.set(s,s,s*1.8);d.lookAt(v.clone().multiplyScalar(3));d.updateMatrix();fur.setMatrixAt(n,d.matrix);
  col.copy(cB).lerp(cT,(y+1)/2);if(Math.random()<.3)col.lerp(cW,.5);col.convertSRGBToLinear();fur.setColorAt(n,col);n++}
fur.count=n;head.add(fur);
const fp=new THREE.Mesh(new THREE.SphereGeometry(.56,36,28),M(0xffeaf2));fp.position.set(0,-.02,.3);fp.scale.set(1,.9,.7);head.add(fp);
const face=new THREE.Group();head.add(face);
function eye(x){const g=new THREE.Group();g.position.set(x,.03,.67);
  const w=new THREE.Mesh(new THREE.SphereGeometry(.15,28,20),M(0xffffff));w.scale.set(.9,1.12,.45);g.add(w);
  const ir=new THREE.Mesh(new THREE.SphereGeometry(.115,28,20),M(0x682872));ir.position.set(0,-.012,.045);ir.scale.set(.9,1.05,.4);g.add(ir);
  const p=new THREE.Mesh(new THREE.SphereGeometry(.06,20,14),M(0x1d0620));p.position.set(0,-.02,.075);p.scale.z=.4;g.add(p);
  const hm=new THREE.MeshBasicMaterial({color:0xffffff});const a=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),hm);a.position.set(.035,.045,.1);g.add(a);const b=new THREE.Mesh(new THREE.SphereGeometry(.017,8,6),hm);b.position.set(-.035,-.055,.1);g.add(b);
  const sg=Math.sign(x);[0,1,2].forEach(k=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.008,.014,.1,6),M(0x2a0a2c));const q=(.4+k*.32)*sg;l.position.set(Math.sin(q)*.145,Math.cos(q)*.17,.03);l.rotation.z=-q;g.add(l)});
  face.add(g);return g}
T.eyes=[eye(-.21),eye(.21)];
[-.36,.36].forEach(x=>{const c=new THREE.Mesh(new THREE.SphereGeometry(.08,16,12),new THREE.MeshStandardMaterial({color:0xff6fa3,transparent:true,opacity:.55}));c.position.set(x,-.14,.66);c.scale.set(1.25,.7,.3);face.add(c)});
T.brows=[-.21,.21].map(x=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,.12,6),M(0x8a3f96));b.rotation.z=Math.PI/2+(x<0?-.25:.25);b.position.set(x*1.05,.25,.66);face.add(b);return b});
const nose=new THREE.Mesh(new THREE.SphereGeometry(.028,10,8),M(0xe0709f));nose.position.set(0,-.1,.76);face.add(nose);
const mouth=new THREE.Group();mouth.position.set(0,-.24,.72);face.add(mouth);T.mouth=mouth;
const mi=new THREE.Mesh(new THREE.SphereGeometry(.08,22,14),M(0x4a0f35));mi.scale.set(1,.22,.35);mouth.add(mi);
const lips=new THREE.Mesh(new THREE.TorusGeometry(.08,.017,8,28),M(0xd6336f));lips.scale.set(1,.22,1);mouth.add(lips);
T.tongue=new THREE.Mesh(new THREE.SphereGeometry(.045,14,10),M(0xff8fb5));T.tongue.position.set(0,-.02,.02);T.tongue.scale.set(1,.45,.5);mouth.add(T.tongue);
[-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.19,20,16),M(0xe880b4));e.position.set(.48*s,.55,.05);e.scale.set(.85,1.05,.6);e.rotation.z=-.5*s;head.add(e);const i=new THREE.Mesh(new THREE.SphereGeometry(.12,16,12),M(0xffc2da));i.position.set(.5*s,.55,.18);i.scale.set(.7,.9,.3);i.rotation.z=-.5*s;head.add(i)});
const bow=new THREE.Group();bow.position.set(-.3,.55,.45);bow.rotation.set(.35,0,.35);head.add(bow);T.bow=bow;const bm=M(0xbc3265);
[-1,1].forEach(s=>{const l=new THREE.Mesh(new THREE.SphereGeometry(.16,20,14),bm);l.position.x=.16*s;l.scale.set(1.1,.75,.45);l.rotation.z=.35*s;bow.add(l);const t=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),bm);t.position.set(.08*s,-.15,0);t.scale.set(.6,1.4,.4);t.rotation.z=.4*s;bow.add(t);const dd=new THREE.Mesh(new THREE.SphereGeometry(.025,8,6),M(0xffffff));dd.position.set(.18*s,.03,.07);bow.add(dd)});
const kn=new THREE.Mesh(new THREE.SphereGeometry(.07,14,10),M(0x8c2149));kn.scale.z=.6;bow.add(kn);
// body: little dress
const dress=new THREE.Mesh(new THREE.CylinderGeometry(.2,.44,.72,32),M(0xbc3265));dress.position.y=-.02;rig.add(dress);
const hem=new THREE.Mesh(new THREE.TorusGeometry(.44,.035,10,40),M(0xffc2da));hem.rotation.x=Math.PI/2;hem.position.y=-.38;rig.add(hem);
const collar=new THREE.Mesh(new THREE.TorusGeometry(.19,.045,10,32),M(0xffffff));collar.rotation.x=Math.PI/2;collar.position.y=.33;rig.add(collar);
[.16,0].forEach(y=>{const b=new THREE.Mesh(new THREE.SphereGeometry(.03,10,8),M(0xffffff));b.position.set(0,y,.27+(.16-y)*.3);rig.add(b)});
// arms with hands
function arm(s){const g=new THREE.Group();g.position.set(.24*s,.24,.08);
  const sl=new THREE.Mesh(new THREE.SphereGeometry(.09,14,10),M(0xbc3265));g.add(sl);
  const up=new THREE.Mesh(new THREE.CylinderGeometry(.065,.056,.48,12),M(0xe880b4));up.position.y=-.27;g.add(up);
  const hand=new THREE.Group();hand.position.y=-.54;g.add(hand);
  const palm=new THREE.Mesh(new THREE.SphereGeometry(.1,16,12),M(0xffd3e3));palm.scale.set(.9,1.05,.75);hand.add(palm);
  const th=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),M(0xffd3e3));th.position.set(-.07*s,.02,.03);th.scale.set(1,1.5,1);th.rotation.z=.5*s;hand.add(th);
  const fi=new THREE.Mesh(new THREE.CylinderGeometry(.028,.024,.13,8),M(0xffd3e3));fi.position.set(0,-.13,.02);hand.add(fi);g.userData.finger=fi;
  rig.add(g);return g}
T.aL=arm(-1);T.aR=arm(1);
[-.13,.13].forEach(x=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.045,.04,.34,10),M(0xe880b4));l.position.set(x,-.52,0);rig.add(l);const sh=new THREE.Mesh(new THREE.SphereGeometry(.1,16,12),M(0x682872));sh.position.set(x,-.72,.05);sh.scale.set(1,.6,1.4);rig.add(sh)});
// shadow
const sc=document.createElement('canvas');sc.width=sc.height=128;const sx=sc.getContext('2d');const gr=sx.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(104,40,114,.35)');gr.addColorStop(1,'rgba(104,40,114,0)');sx.fillStyle=gr;sx.fillRect(0,0,128,128);
T.shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),transparent:true,depthWrite:false}));T.shadow.position.set(0,-.8,-.5);peasy.add(T.shadow);
// letter blocks around the stage
const deco=new THREE.Group();S.add(deco);T.deco=deco;
function tex(ch,bg){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,256,256);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=14;x.strokeRect(14,14,228,228);x.fillStyle='#fff';x.font='800 170px Montserrat, Arial, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(ch,128,140);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
T.blocks=[['A','#bc3265',-.38,.3],['B','#682872',.38,.34],['C','#bc3265',.4,-.1],['b','#4a1c52',-.4,-.12],['E','#8a3f96',-.22,.42]].map((q,i)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({map:tex(q[0],q[1]),roughness:.5}));b.userData={x:q[2],y:q[3],ph:i*1.3,r:(i%2?1:-1)*.3};deco.add(b);return b});
}

function size(){if(!R)return;R.setSize(innerWidth,innerHeight,false);const c=T.cam;c.left=0;c.right=innerWidth;c.top=0;c.bottom=-innerHeight;c.updateProjectionMatrix()}
addEventListener('resize',size);size();

let open=0,blinkT=2,lastW=-2,t0=performance.now(),last=t0;
function loop(now){
  tourbar();
  const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000,sp=reduce?.25:1;
  if(mode==='tour'&&!audio.paused){let k=-1;const ST=steps();ST.forEach((s,i)=>{if(audio.currentTime>=s.t)k=i});if(k!==step){step=k;if(hlEl)hlEl.classList.remove('hl');hlEl=k>=0?$(ST[k].el):null;if(hlEl){if(hlEl!==stage)hlEl.classList.add('hl');bring(hlEl)}}}
  if(mode==='tour'&&hlEl&&!audio.paused&&now-userAt>1500&&now-bringAt>900&&scrollGoal==null){const r=hlEl.getBoundingClientRect(),tall=r.height>innerHeight-140;if(tall?(r.top>innerHeight*.45||r.bottom<innerHeight*.35):(r.top<40||r.bottom>innerHeight+10))bring(hlEl)}
  if(scrollGoal!=null){const y=scrollY,d=scrollGoal-y;if(Math.abs(d)<2||reduce){jump(scrollGoal);scrollGoal=null}else{jump(y+d*.14);if(Math.abs(scrollY-lastY)<.5){if(++stuck>12){scrollGoal=null}}else stuck=0;lastY=scrollY}}
  plan();
  const f=reduce?1:1-Math.pow(.02,dt*1.6),dist=Math.hypot(goal.x-pos.x,goal.y-pos.y);
  pos.x+=(goal.x-pos.x)*f;pos.y+=(goal.y-pos.y)*f;pos.s+=(goal.s-pos.s)*f;
  const flying=dist>40&&!reduce;
  const wi=!audio.paused||audio.currentTime>0&&!audio.ended?curWord():-1;
  if(wi!==lastW&&!audio.ended){if(wi>=0)showPhrase(wi);spans.forEach(s=>{const i=+s.dataset.i;s.className=i<wi?'done':i===wi?'on':''});lastW=wi}
  placeBubble();
  if(R){
    const lv=level();open+=(lv-open)*.45;const talking=!audio.paused;
    const j=(now-jumpAt)/1000;let hop=0,sq=0;if(!reduce&&!flying){if(j>=0&&j<.12)sq=-j/.12*.1;else if(j>=.12&&j<.7)hop=Math.sin((j-.12)/.58*Math.PI)*.5;else if(j>=.7&&j<.95)sq=-Math.sin((j-.7)/.25*Math.PI)*.12}
    const sc=pos.s/2.5,P=T.peasy,fl=Math.sin(t*1.6*sp)*.08*(reduce?.3:1);
    P.scale.setScalar(sc);P.position.set(pos.x,-pos.y+(fl+hop-.1)*sc,0);
    T.rig.scale.set(1-sq*.5,1+sq+(hop>0?.04:0),1-sq*.5);
    T.shadow.position.y=-.8-fl-hop;T.shadow.scale.setScalar(Math.max(.5,1-hop*.8));T.shadow.visible=!flying&&mode==='home';
    T.mouth.scale.set(1+open*.3,1+open*4.2,1);T.tongue.visible=open>.12;
    blinkT-=dt;let bl=1;if(blinkT<0){bl=Math.max(.08,Math.abs(blinkT*8+1)*.9);if(blinkT<-.25)blinkT=2+Math.random()*3}
    T.eyes.forEach(e=>e.scale.y=bl);T.brows.forEach(b=>b.position.y=.25+open*.03);
    T.bow.rotation.z=.35+Math.sin(t*2.4*sp)*.08+(talking?Math.sin(t*9)*.05:0);
    const pointing=mode==='tour'&&goal.tx!=null&&!flying;
    const tilt=flying?-Math.sign(goal.x-pos.x)*.25:(talking&&!reduce?Math.sin(t*2.6)*.05:0);
    T.rig.rotation.z+=(tilt-T.rig.rotation.z)*.12;
    const fy=pointing?(goal.side>0?-.12:.12):0;T.rig.rotation.y+=(fy-T.rig.rotation.y)*.1;
    T.head.rotation.x=Math.sin(t*1.3*sp)*.04;
    const armBy=(a,s)=>{let z;
      if(flying)z=s*(2.4+Math.sin(t*14)*.3);
      else if(pointing&&s===goal.side){const wx=(goal.tx-pos.x)/sc,wy=-(goal.ty-pos.y)/sc;z=Math.atan2(wx-.24*s,-(wy-.14))+Math.sin(t*5)*.05}
      else if(talking&&s===1&&mode!=='tour')z=2.5+Math.sin(t*6)*.35;
      else if(!talking&&mode==='home'&&s===1&&(t%7)<2&&!reduce)z=2.6+Math.sin(t*8)*.4;
      else z=s*.22+(talking?s*Math.sin(t*3+s)*.12:0);
      a.rotation.z+=(z-a.rotation.z)*.18;a.userData.finger.visible=pointing&&s===goal.side};
    armBy(T.aR,1);armBy(T.aL,-1);
    const r=stage.getBoundingClientRect(),u=r.width;T.deco.visible=r.bottom>0&&r.top<innerHeight;
    T.blocks.forEach(b=>{const q=b.userData;b.scale.setScalar(u*.1);b.position.set(r.left+r.width/2+q.x*u,-(r.top+r.height*.45)+(q.y+Math.sin(t*1.2*sp+q.ph)*.02)*u,-300);b.rotation.x=t*q.r*sp*.6+.3;b.rotation.y=t*q.r*sp+q.ph});
    R.render(T.S,T.cam);
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

})();
