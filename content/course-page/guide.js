// Peasy at the side: guided tour + tap anything to hear about it. Words show under her; when
// VOICE has a file for a line ({id:url}), she speaks it and the words follow the sound.
{
const G=PEASY.lines,VOICE=window.EPE_VOICE||{},$g=i=>document.getElementById(i),dock=$g('pz'),cap=$g('pz-t'),aud=new Audio();
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let i=-1,tour=false,play=false,text='',words=[],tm=[],total=0,pos=0,ph=[],shown=-1,el=null,quiet=false,wait=null,extra=false,jump=-9;
const mode=m=>{dock.dataset.m=m;document.body.classList.toggle('touring',m==='tour');ui()};
const svg={play:'<path d="M7 4l13 8-13 8z" fill="currentColor"/>',pause:'<path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/>',next:'<path d="M4 5l9 7-9 7zM15 5h4v14h-4z" fill="currentColor"/>',re:'<path d="M12 5a7 7 0 1 1-6.600 4.700" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/><path d="M4 3v7h7z" fill="currentColor"/>',x:'<rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/>'};
const btn=(id,ic,t)=>{const b=$g(id),h=`<svg viewBox="0 0 24 24" aria-hidden="true">${svg[ic]}</svg><span>${t}</span>`;if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h}};
function ui(){btn('pz-p',play?'pause':'play',play?'Rok Dein':'Suniye');btn('pz-n','next',tour?'Aage':'Poora Tour');btn('pz-r','re',tour?'Shuru Se':'Dobara');btn('pz-x','x','Band Karein');$g('pz-b').style.width=tour?100*(i+1)/G.length+'%':'0'}
function set(t){text=t;words=t.split(' ');tm=[];total=0;ph=[];let c=[];words.forEach((w,k)=>{tm.push(total);total+=.2+w.length*.036+(/[.!?]"?$/.test(w)?.55:/[,:]$/.test(w)?.25:0);c.push(k);if((/[.!?]"?$/.test(w)&&c.length>2)||(/[,:]$/.test(w)&&c.length>11)||k===words.length-1){ph.push(c);c=[]}});pos=0;shown=-1;draw()}
function draw(){let k=0;while(k<words.length-1&&tm[k+1]<=pos)k++;const p=ph.findIndex(a=>a.includes(k));if(p!==shown){shown=p;cap.innerHTML='';ph[p].forEach(n=>{const s=document.createElement('span');s.textContent=words[n];s.dataset.k=n;cap.append(s,' ')})}
  cap.querySelectorAll('span').forEach(s=>{const n=+s.dataset.k;s.className=n===k&&play?'on':n<=k?'was':''})}
function mark(n){if(el)el.classList.remove('pz-hl');el=n;if(n)n.classList.add('pz-hl')}
function bring(n){const r=n.getBoundingClientRect(),wide=innerWidth>=1180,av=innerHeight-(wide||dock.dataset.m==='idle'?0:dock.offsetHeight+16),t=scrollY+r.top-Math.max(14,(av-r.height)/2);window.scrollTo({top:Math.max(0,t),behavior:calm?'auto':'smooth'})}
async function start(k,isTour){clearTimeout(wait);extra=false;quiet=false;i=k;tour=isTour;const[id,sel,t,pre]=G[k];
  if(pre){const b=document.querySelector(pre);if(b&&b.getAttribute('aria-selected')!=='true')b.click()}
  aud.pause();play=true;set(t);mode(isTour?'tour':'say');jump=performance.now();const n=document.querySelector(sel);mark(n);
  if(isTour)requestAnimationFrame(()=>requestAnimationFrame(()=>bring(n)));
  if(VOICE[id]){aud.src=VOICE[id];try{await aud.play()}catch(e){}}ui()}
function say(t){extra=true;aud.pause();clearTimeout(wait);play=true;set(t);tour=false;mode('say');jump=performance.now()}
function done(){play=false;pos=total;draw();ui();if(tour&&i<G.length-1)wait=setTimeout(()=>start(i+1,true),700);
  else if(tour)wait=setTimeout(()=>stop(true),3500);else wait=setTimeout(()=>{if(!play){mark(null);if(extra)stop(true)}},2600)}
function stop(soft){clearTimeout(wait);aud.pause();play=false;tour=false;mark(null);quiet=!soft;mode('idle');$g('pz-h').textContent=PEASY.bye}
function toggle(){if(play){play=false;aud.pause()}else{clearTimeout(wait);if(pos>=total)return start(tour&&i<G.length-1?i+1:Math.max(i,0),tour);play=true;if(aud.src&&VOICE[G[i][0]]&&!extra)aud.play().catch(()=>{})}draw();ui()}
$g('pz-p').onclick=toggle;$g('pz-n').onclick=()=>start((i+1)%G.length,true);$g('pz-r').onclick=()=>start(tour||i<0?0:i,tour||i<0);$g('pz-x').onclick=()=>stop(false);
$g('pz-c').onclick=()=>dock.dataset.m==='idle'?start(0,true):toggle();$g('pz-h').onclick=()=>start(0,true);
document.querySelectorAll('.listen').forEach(b=>b.onclick=()=>start(0,true));
// tap a part of the page: Peasy explains just that part
const find=t=>{const wk=t.closest('#wk [role=tab],#wk [data-w]');if(wk)return'w'+(wk.dataset.w??wk.id.slice(1));if(t.closest('#t0'))return'portal';if(t.closest('#t1'))return'stu0';
  if(t.closest('dialog,a,#pz,#game,summary,[data-p]'))return null;let best=null;for(const[id,sel]of G){const n=document.querySelector(sel);if(n&&n.contains(t)&&!n.closest('[hidden]'))best=id}return best};
document.addEventListener('click',e=>{if(!e.isTrusted&&!e.detail)return;if(e.target.closest('#pz'))return;
  if(e.target.closest('a[href^=http],[data-p]')){if(play)toggle();return}
  if(quiet)return;const id=find(e.target);if(id)setTimeout(()=>start(G.findIndex(g=>g[0]===id),false),30)});
document.addEventListener('peasy',e=>{if(!quiet&&!tour)say(e.detail?PEASY.ok:PEASY.no)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&dock.dataset.m!=='idle')stop(false)});
$g('pz-h').textContent=PEASY.hi;mode('idle');if(location.hash==='#peasy')setTimeout(()=>start(0,true),900);
let last=performance.now();
function tick(now){const dt=Math.min(.1,(now-last)/1000);last=now;if(play){if(!aud.paused&&aud.duration)pos=aud.currentTime/aud.duration*total;else pos+=dt;draw();if(aud.src&&!aud.paused?aud.ended:pos>=total)done()}requestAnimationFrame(tick)}
aud.onended=()=>{if(play)done()};requestAnimationFrame(tick);
// ---------- 3D Peasy (same model as the homepage guide) ----------
const go3d=()=>{const THREE=window.THREE;if(!THREE)return;const cv=$g('pz-cv');let R;try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true})}catch(e){return}
R.setPixelRatio(Math.min(devicePixelRatio,2));R.outputEncoding=THREE.sRGBEncoding;const reduce=true,T={},S=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1.250,1.250,1.750,-1,-50,50);cam.position.z=10;
S.add(new THREE.HemisphereLight(0xffffff,0xf3c6d8,.78));const dl=new THREE.DirectionalLight(0xffffff,.8);dl.position.set(.4,.7,1);S.add(dl);const dl2=new THREE.DirectionalLight(0xffb3d1,.35);dl2.position.set(-1,.3,-.5);S.add(dl2);
const M=c=>{const m=new THREE.MeshStandardMaterial({color:c,roughness:.5,metalness:0});m.color.convertSRGBToLinear();return m};
/*MODEL*/
let sz=0,blink=2,open=0,pt=0,t0=performance.now(),lt=t0;dock.classList.add('ready');
function loop(now){requestAnimationFrame(loop);if(document.hidden||(!play&&now-lt<32))return;const dt=Math.min(.05,(now-lt)/1000);lt=now;const w=cv.clientWidth;if(!w)return;if(w!==sz){sz=w;R.setSize(w,cv.clientHeight,false)}
  const t=(now-t0)/1000,k=calm?.25:1,j=(now-jump)/1000,hop=!calm&&j>0&&j<.6?Math.sin(j/.6*Math.PI)*.28:0;
  peasy.position.y=Math.sin(t*1.6*k)*.04+hop;open+=((play?.35+.45*Math.abs(Math.sin(t*9)*Math.sin(t*5.300)):0)-open)*.35;
  T.mouth.scale.set(1+open*.3,1+open*4.200,1);T.tongue.visible=open>.12;blink-=dt;let b=1;if(blink<0){b=Math.max(.08,Math.abs(blink*8+1)*.9);if(blink<-.25)blink=2+Math.random()*3}T.eyes.forEach(e=>e.scale.y=b);
  T.bow.rotation.z=.35+Math.sin(t*2.400*k)*.08;T.head.rotation.x=Math.sin(t*1.300*k)*.04;
  const point=dock.dataset.m!=='idle'&&el;pt+=((point?1:0)-pt)*.1;T.rig.rotation.y=-.32*pt;T.rig.rotation.z=play&&!calm?Math.sin(t*2.600)*.05:0;
  const L=point?-1.750+Math.sin(t*5)*.06:-.22-(play?Math.sin(t*3)*.12:0),A=!point&&!calm&&(t%6)<2.500?2.600+Math.sin(t*8)*.4:play?.5+Math.sin(t*4)*.25:.22;
  T.aL.rotation.z+=(L-T.aL.rotation.z)*.15;T.aR.rotation.z+=(A-T.aR.rotation.z)*.15;T.aL.userData.finger.visible=!!point;T.aR.userData.finger.visible=false;R.render(S,cam)}
requestAnimationFrame(loop)};
const sc=document.createElement('script');sc.src=dock.dataset.three;sc.onload=go3d;(window.requestIdleCallback||setTimeout)(()=>document.body.append(sc));
}
