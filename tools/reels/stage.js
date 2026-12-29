// Runs in the page. PEASY_SRC (from the mascot plugin) builds the same 3D Peasy; draw(t) paints one exact moment.
(function(){
let seed=7;Math.random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}; // same fur in every worker
const reduce=false,T={},canvas=document.getElementById('c');
const R=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(1080,1920,false);R.outputEncoding=THREE.sRGBEncoding;
new Function('THREE','R','T','reduce',window.PEASY_SRC)(THREE,R,T,reduce);
const c=T.cam;c.left=0;c.right=1080;c.top=0;c.bottom=-1920;c.updateProjectionMatrix();
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const K=window.K={clamp,p:(t,a,d=.35)=>clamp((t-a)/d),ease:x=>1-Math.pow(1-x,3),back:x=>x<=0?0:x>=1?1:1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2),
 set(id,o){const e=document.getElementById(id),s=e.style;if('o'in o)s.opacity=o.o;s.transform=`translate(${o.x||0}px,${o.y||0}px) rotate(${o.r||0}deg) scale(${'s'in o?o.s:1})`}};
document.getElementById('scene').innerHTML=REEL.html;
const caps=REEL.captions,cap=document.getElementById('cap');
function pose(t){let q=REEL.poses[0];for(const x of REEL.poses)if(t>=x[0])q=x;return q}
const target=(name,s,t)=>name==='point'&&s===1?2.02+Math.sin(t*5)*.06:name==='stop'?s*(1.75+Math.sin(t*9)*.04):name==='cheer'?s*(2.0+Math.sin(t*10+s)*.22):name==='wave'&&s===1?1.95+Math.sin(t*9)*.28:name==='think'&&s===-1?-1.9:s*.42+s*Math.sin(t*3+s)*.1;
window.draw=t=>{
 const k=caps.find(x=>t>=x[0]&&t<x[1]);cap.innerHTML=k?`<span style="transform:scale(${.9+.1*K.back(K.p(t,k[0],.22))})">${k[2]}</span>`:'';
 REEL.update(t,K);
 let open=0;if(window.ENV){open=ENV[Math.floor(t*30)]||0}else if(k)open=Math.max(0,Math.sin(t*17)*.55+Math.sin(t*27+1)*.35)*.8;
 const [t0,name]=pose(t),i=REEL.poses.findIndex(x=>x[0]===t0),prev=i>0?REEL.poses[i-1][1]:name,m=K.ease(K.p(t,t0,.3));
 const j=t-t0;let hop=0,sq=0;if(j<.12)sq=-j/.12*.1;else if(j<.6)hop=Math.sin((j-.12)/.48*Math.PI)*.22;else if(j<.8)sq=-Math.sin((j-.6)/.2*Math.PI)*.1;
 const sc=262,P=T.peasy;P.scale.setScalar(sc);P.position.set(540,-1495+(hop+Math.sin(t*1.6)*.02)*sc,0);
 T.rig.scale.set(1-sq*.5,1+sq,1-sq*.5);T.rig.rotation.z=Math.sin(t*2.6)*.04;T.rig.rotation.y=Math.sin(t*.9)*.1;T.head.rotation.x=name==='point'?-.12:Math.sin(t*1.3)*.04;T.head.rotation.z=name==='think'?.12*m:0;
 T.shadow.position.y=-.8-hop;T.shadow.scale.setScalar(1.1-hop);
 T.mouth.scale.set(1+open*.3,1+open*4.2,1);T.tongue.visible=open>.12;
 const b=(t+.6)%3.1,bl=b<.16?Math.max(.08,Math.abs(b/.08-1)):1;T.eyes.forEach(e=>e.scale.y=bl);T.brows.forEach(x=>x.position.y=.25+open*.03+(name==='stop'?.05:0));T.brows.forEach((x,i)=>x.rotation.z=Math.PI/2+(i?-1:1)*(name==='stop'?-.25:.12));
 T.bow.rotation.z=.35+Math.sin(t*2.4)*.08;
 [[T.aR,1],[T.aL,-1]].forEach(([a,s])=>{a.rotation.z=target(prev,s,t)*(1-m)+target(name,s,t)*m;const up=clamp((Math.abs(a.rotation.z)-.7)/.6);a.position.z=.08+.8*up;a.scale.y=1+.32*up;a.userData.finger.visible=name==='point'&&s===1});
 R.render(T.S,T.cam);
};
})();
