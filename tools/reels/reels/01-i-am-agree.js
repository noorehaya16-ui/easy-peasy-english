// Script 1: I Am Agree. Times are in seconds; they are moved to fit the voice when it is made.
window.REEL={dur:22,
scenes:[[0,'office'],[3.05,'rooftop'],[8.85,'classroom'],[11.65,'garden'],[16.95,'dhaba']],
captions:[[0,1.7,'“I am agree” bolte hain?'],[1.8,3,'Ruk jayen!'],[3.2,6.2,'Urdu mein: main muttafiq hoon'],[6.3,8.8,'Is liye dimagh “am” laga deta hai'],[9,11.6,'Magar “agree” khud verb hai'],[11.8,14,'Bas kahein: I agree.'],[14.2,16.8,'Na maanein to: I don’t agree.'],[17.1,21.7,'Us dost ko bhejein jo har meeting mein ye kehta hai']],
poses:[[0,'point'],[1.8,'stop'],[3.2,'think'],[6.3,'point'],[9,'idle'],[11.8,'cheer'],[14.2,'point'],[17.1,'wave']],
html:`
<div id="a" style="left:0;right:0;top:215px;text-align:center"><div class="big" style="font-size:176px">I <span style="color:#bc3265">am</span> agree</div></div>
<svg id="x" style="left:110px;top:80px" width="750" height="480" viewBox="0 0 750 480"><path id="x1" d="M60 60L690 420" stroke="#d92b3a" stroke-width="34" stroke-linecap="round" pathLength="1" stroke-dasharray="1.2"/><path id="x2" d="M690 60L60 420" stroke="#d92b3a" stroke-width="34" stroke-linecap="round" pathLength="1" stroke-dasharray="1.2"/></svg>
<div id="u0" class="lab" style="left:62px;top:60px">Urdu</div>
<div id="u1" class="chip" style="font-size:70px;left:62px;top:125px;background:#fde9f1">main</div><div id="u2" class="chip" style="font-size:70px;left:288px;top:125px;background:#fde9f1">muttafiq</div><div id="u3" class="chip" style="font-size:70px;left:662px;top:125px;background:#bc3265;color:#fff">hoon</div>
<svg id="ar" style="left:0;top:0" width="948" height="640"><path d="M770 255 C770 350 420 300 420 398" fill="none" stroke="#bc3265" stroke-width="12" stroke-linecap="round" pathLength="1" stroke-dasharray="1.2" id="arp"/><path id="arh" d="M392 378L420 412L448 378" fill="none" stroke="#bc3265" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div id="e0" class="lab" style="left:62px;top:360px">English</div>
<div id="e1" class="chip" style="left:225px;top:425px;background:#efe3f3">I</div><div id="e2" class="chip" style="left:340px;top:425px;background:#bc3265;color:#fff">am</div><div id="e3" class="chip" style="left:535px;top:425px;background:#682872;color:#fff">agree</div>
<div id="v" class="lab" style="left:565px;top:560px;color:#682872">Verb</div>
<div id="g1" style="left:70px;top:95px;width:800px;height:200px;border-radius:36px;background:#e3f5e8"></div><div id="g1t" class="big" style="left:245px;top:145px;font-size:122px;color:#17683a">I agree.</div>
<svg id="g1c" style="left:105px;top:135px" width="120" height="120"><circle cx="60" cy="60" r="56" fill="#1f8a4c"/><path d="M34 62L53 81L88 42" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div id="g2" style="left:70px;top:345px;width:800px;height:200px;border-radius:36px;background:#e3f5e8"></div><div id="g2t" class="big" style="left:245px;top:405px;font-size:94px;color:#17683a">I don’t agree.</div>
<svg id="g2c" style="left:105px;top:385px" width="120" height="120"><circle cx="60" cy="60" r="56" fill="#1f8a4c"/><path d="M34 62L53 81L88 42" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>
<div id="z1" class="big" style="left:0;right:0;top:85px;text-align:center;font-size:104px;line-height:1.08">Dost Ko<br>Bhejein</div>
<svg id="z2" style="left:354px;top:345px" width="240" height="220" viewBox="0 0 240 220"><path d="M12 104L226 14L150 206L112 128Z" fill="#bc3265"/><path d="M112 128L226 14" stroke="#fff" stroke-width="9"/></svg>`,
update(t,K){const {p,ease,back,set}=K,on=(a,b)=>ease(p(t,a,.25))*(1-ease(p(t,b,.25)));
 const A=1-ease(p(t,3,.25));set('a',{o:A,s:.94+.06*back(p(t,0,.3)),r:t>1.1&&t<1.5?Math.sin(t*60)*1.2:0});
 set('x',{o:A*(t>1.05?1:0)});x1.style.strokeDashoffset=1.2-1.2*p(t,1.05,.18);x2.style.strokeDashoffset=1.2-1.2*p(t,1.25,.18);
 const U=1-ease(p(t,8.8,.25));set('u0',{o:on(3.2,8.8)});['u1','u2','u3'].forEach((id,i)=>set(id,{o:U*p(t,3.7+i*.4,.15),s:back(p(t,3.7+i*.4))}));
 set('ar',{o:U*(t>6.4?1:0)});arp.style.strokeDashoffset=1.2-1.2*ease(p(t,6.4,.6));arh.style.opacity=p(t,6.95,.1);
 const E=1-ease(p(t,11.6,.2)),up=-190*ease(p(t,8.9,.4)),am=p(t,9.6,.7);
 set('e0',{o:on(5.6,8.8)});set('e1',{o:E*p(t,5.8,.15),s:back(p(t,5.8)),y:up,x:50*ease(p(t,10.2,.4))});
 set('e2',{o:E*p(t,7,.15)*(1-am),s:back(p(t,7)),y:up+430*am*am,r:55*am});
 set('e3',{o:E*p(t,6,.15),s:back(p(t,6))*(1+.16*Math.sin(p(t,10.3,.5)*Math.PI)),y:up,x:-125*ease(p(t,10.2,.4))});set('v',{o:E*p(t,10.4,.2),y:up+20*(1-back(p(t,10.4))),x:-120});
 const G=1-ease(p(t,16.9,.2));[['g1',11.8],['g2',14.2]].forEach(([g,a])=>{set(g,{o:G*p(t,a,.15),s:back(p(t,a))});set(g+'t',{o:G*p(t,a+.15,.2)});set(g+'c',{o:G*p(t,a+.35,.1),s:back(p(t,a+.35))})});
 set('z1',{o:p(t,17.1,.2),s:back(p(t,17.1))});const f=p(t,17.6,.6);set('z2',{o:f,x:-260*(1-ease(f))+Math.sin(t*3)*14,y:170*(1-ease(f))-Math.sin(t*3)*12});
}};
