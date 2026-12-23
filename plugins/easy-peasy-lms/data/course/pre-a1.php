<?php if ( ! defined( 'ABSPATH' ) ) exit; // Made by content/course-page/build.py ?>
<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
%%META%%<style>@font-face{font-family:"Baloo 2";font-weight:500;font-display:swap;src:url(%%A%%baloo-500.woff2)}@font-face{font-family:"Baloo 2";font-weight:600;font-display:swap;src:url(%%A%%baloo-600.woff2)}@font-face{font-family:"Baloo 2";font-weight:700;font-display:swap;src:url(%%A%%baloo-700.woff2)}@font-face{font-family:"Baloo 2";font-weight:800;font-display:swap;src:url(%%A%%baloo-800.woff2)}</style>
<style>
:root{color-scheme:light;--ink:#2a1540;--pur:#682872;--pink:#d81e63;--yel:#ffcf24;--blue:#1677d2;--grn:#1f8a3b;--org:#e85d04}
body.pre{--a:#4cc3f7;--a2:#a9e6ff;--ht:#17264d;--hill:#8fd14f;--hill2:#6bbb35;--main:#d81e63;--soft:#e8f7ff}
body.a1{--a:#ffc928;--a2:#ffe48a;--ht:#4a1452;--hill:#ff8fb8;--hill2:#f0578f;--main:#682872;--soft:#fff6d9}
body.a2{--a:#0f5a3a;--a2:#1b7a50;--ht:#fff;--hill:#d9934a;--hill2:#b8732f;--main:#0f5a3a;--soft:#e9f6ee}
*{box-sizing:border-box;min-width:0}html{scroll-behavior:smooth;scroll-padding-top:12px}
body{margin:0;background:#fff;color:var(--ink);font:500 18px/1.45 "Baloo 2","Trebuchet MS",sans-serif;overflow-x:clip}
h1,h2,h3{margin:0;line-height:1.05;font-weight:800;text-wrap:balance}h1{font-size:clamp(38px,6vw,68px)}h2{font-size:clamp(31px,4.4vw,48px)}h3{font-size:23px}
p{margin:0;max-width:62ch}img{display:block;max-width:100%}
.band{padding:clamp(38px,5vw,72px) max(5vw,16px)}.in{max-width:1160px;margin:auto}
button,.btn{font:700 19px/1.15 "Baloo 2",sans-serif;cursor:pointer;border:0;color:inherit}
[hidden]{display:none!important}:focus-visible{outline:4px solid var(--ink);outline-offset:3px}
.btn,.wks button{--b:216,30,99;--al:.92;--tx:#fff;position:relative;overflow:hidden;isolation:isolate;color:var(--tx);background:linear-gradient(180deg,rgba(255,255,255,.36),rgba(255,255,255,0) 40%,rgba(255,255,255,.14)),rgba(var(--b),var(--al));border:1.5px solid rgba(255,255,255,.75);-webkit-backdrop-filter:blur(12px) saturate(1.6);backdrop-filter:blur(12px) saturate(1.6);box-shadow:inset 0 2px 1px rgba(255,255,255,.75),inset 0 -8px 14px rgba(255,255,255,.14),0 10px 24px rgba(var(--b),.42),0 2px 5px rgba(42,21,64,.22);transition:transform .22s cubic-bezier(.3,1.6,.5,1),box-shadow .22s}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:56px;padding:10px 28px;border-radius:99px;text-decoration:none}
.btn::after,.wks button::after{content:"";position:absolute;inset:-20% auto -20% -60%;width:38%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.65),transparent);transform:skewX(-20deg);z-index:-1}
.btn:hover,.wks button:hover{transform:translateY(-4px) scale(1.03);box-shadow:inset 0 2px 1px rgba(255,255,255,.85),inset 0 -8px 14px rgba(255,255,255,.2),0 16px 32px rgba(var(--b),.5),0 2px 5px rgba(42,21,64,.2)}.btn:active,.wks button:active{transform:scale(.95)}
.btn.y{--b:255,207,36;--al:.96;--tx:var(--ink)}.btn.g{--b:24,122,50}.btn.w{--b:255,255,255;--al:.5;--tx:var(--ink);box-shadow:inset 0 2px 1px #fff,0 10px 24px rgba(42,21,64,.2)}.pan .btn.w{--al:.74}.btn.p{--b:104,40,114}.btn.b{--b:18,104,190}
.row{display:flex;flex-wrap:wrap;gap:16px 14px}.btn svg{width:22px;height:22px}
.hero{background:linear-gradient(var(--a),var(--a2));color:var(--ht);padding-block:16px 0;position:relative;overflow:hidden}
.top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px}
.logo{background:#fff;border-radius:16px;padding:8px 14px}.logo img{height:38px}
.lv,.sw{background:linear-gradient(#ffffff66,#ffffff26);border:1.5px solid #ffffff99;box-shadow:inset 0 2px 1px #ffffffa6,0 8px 20px #2a15402e;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}.lv{display:flex;gap:6px;padding:6px;border-radius:99px}.lv a{padding:9px 16px;border-radius:99px;text-decoration:none;font-weight:800;transition:background .2s;color:inherit}.lv a:hover{background:#ffffff4d}.lv a[aria-current]{background:#fff;color:var(--ink)}
.hg{display:grid;grid-template-columns:1.05fr 1fr;gap:20px 40px;align-items:center;padding-top:clamp(20px,3vw,40px)}
.hg>div:first-child{padding-bottom:clamp(60px,9vw,130px);position:relative;z-index:2}
.age{display:inline-block;background:#fff;color:var(--ink);border-radius:99px;padding:5px 18px;font-weight:800;margin-bottom:14px}
.hero p{font-size:21px;margin:14px 0 24px}
.sc{position:relative;align-self:end;min-height:clamp(300px,38vw,470px);z-index:2}
.sc img{position:absolute;height:auto}.bub{position:absolute;background:#fff;color:var(--ink);border-radius:22px;padding:12px 18px;font:800 20px/1.15 "Baloo 2";z-index:3;box-shadow:0 5px 0 #0002}.bub::after{content:"";position:absolute;bottom:-13px;left:38px;border:8px solid transparent;border-top:14px solid #fff;border-bottom:0}
.hills{position:absolute;left:0;right:0;bottom:-1px;width:100%;height:clamp(60px,9vw,120px);z-index:1}
.facts{background:var(--hill2);color:#fff;padding-block:18px}.facts .in{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;text-align:center}.facts b{display:block;font-size:27px;line-height:1.1}.pre .facts,.a1 .facts,.a2 .facts{color:var(--ink)}
.wks{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:12px;margin:26px 0 24px}
.wks button{--b:var(--r);--al:.94;border-radius:24px;padding:12px 6px 14px;font-size:17px}.wks button b{display:block;font-size:27px;line-height:1}
.wks button[aria-selected=true]{box-shadow:inset 0 2px 1px rgba(255,255,255,.75),0 0 0 4px #fff,0 0 0 8px var(--c)}
.pan{background:var(--c);border-radius:32px;padding:clamp(18px,3vw,36px);display:grid;grid-template-columns:minmax(0,1fr) 290px;gap:clamp(20px,3vw,36px);align-items:center}.pan[hidden]{display:none}
.pan h3{color:#fff;font-size:clamp(27px,3.4vw,38px)}.pan>div>small{color:#fff;font-size:18px;font-weight:700}
.sk{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:18px 0}.sk div{background:#fff;border-radius:18px;padding:13px 16px;line-height:1.3}.sk b{display:flex;align-items:center;gap:8px;color:var(--t);font-size:20px;margin-bottom:3px}.sk svg{width:26px;height:26px;flex:none}
.win{background:var(--yel);border-radius:18px;padding:12px 18px;font-weight:700;margin-bottom:20px;max-width:none}
.po{padding:0;background:none;color:#fff;cursor:zoom-in}.po img{border-radius:16px;border:6px solid #fff;margin-bottom:10px;transition:transform .15s}.po:hover img{transform:rotate(-1.5deg) scale(1.02)}
.play{background:var(--soft)}.pg{display:grid;grid-template-columns:1fr 250px;gap:30px;align-items:center}.game{background:#fff;border-radius:30px;padding:clamp(18px,3vw,32px);box-shadow:0 8px 0 #0000001a;margin-top:22px}
.q{font-size:clamp(23px,3vw,30px);font-weight:800;line-height:1.2;margin-bottom:18px}.op{display:flex;flex-wrap:wrap;gap:14px;min-height:62px}.op .pic{background:var(--soft);border-radius:22px;width:138px;height:138px;padding:12px;box-shadow:0 6px 0 #bcd7e4;display:grid;place-items:center}.op .pic img{max-height:112px}.op .bad{opacity:.35}.op .ok{outline:6px solid var(--grn)}
.line{min-height:62px;border:3px dashed #cdbbd6;border-radius:18px;padding:12px 16px;margin-bottom:16px;font-size:25px;font-weight:700;display:flex;flex-wrap:wrap;gap:6px 10px}
.fb{font-size:20px;font-weight:700;min-height:30px;margin:16px 0 12px;color:var(--grn)}.stars{display:flex;gap:4px}.stars svg{width:38px;height:38px}
.can{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:26px}.can div{background:var(--t);color:#fff;border-radius:26px;padding:22px 20px}.can svg{width:46px;height:46px;margin-bottom:8px}.can p{margin-top:6px;line-height:1.35}
.por{background:var(--pur);color:#fff}.sw{display:inline-flex;gap:8px;padding:8px;border-radius:99px;margin:22px 0}.sw button{padding:13px 26px;border-radius:99px;background:none;transition:background .25s,color .25s}.sw [aria-selected=true]{background:var(--yel);color:var(--ink)}
.pp{display:grid;grid-template-columns:300px 1fr;gap:28px;align-items:start}.pp[hidden]{display:none}.pp>img{border-radius:28px;border:7px solid #fff;width:100%;height:100%;max-height:430px;object-fit:cover}
.ft{display:grid;grid-template-columns:1fr 1fr;gap:14px}.ft div{background:#fff;color:var(--ink);border-radius:20px;padding:14px 16px;display:grid;grid-template-columns:48px 1fr;gap:0 14px;align-items:center;line-height:1.3}.ft i{width:48px;height:48px;border-radius:15px;background:var(--t);display:grid;place-items:center;grid-row:span 2}.ft svg{width:28px;height:28px}.ft b{font-size:19px;align-self:end}.ft span{align-self:start;font-size:16px}.ft div:last-child:nth-child(odd){grid-column:span 2}
.bd{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;align-items:end;margin-top:34px}.bd div{background:var(--t);color:var(--ink);border-radius:18px 18px 6px 6px;padding:12px 6px;text-align:center;font-weight:800;line-height:1.15;display:flex;flex-direction:column;justify-content:end;align-items:center}.bd svg{width:36px;height:36px}.bd span{font-weight:500;font-size:15px}
.gal{display:flex;gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;padding:22px 4px 18px}.gal button{flex:none;width:210px;padding:0;background:none;scroll-snap-align:start;cursor:zoom-in}.gal img{border-radius:14px;box-shadow:0 5px 14px #0003}
.sup{background:var(--soft)}.sg{display:grid;grid-template-columns:repeat(3,1fr);gap:22px 34px;margin-top:24px}.sg h3{color:var(--main)}.sg p{margin-top:4px}
details{background:var(--soft);border-radius:18px;margin-top:12px;padding:0 20px}summary{cursor:pointer;font-weight:700;font-size:20px;padding:15px 0}details p{padding-bottom:16px}
.end{background:linear-gradient(var(--a),var(--a2));color:var(--ht)}.eg{display:grid;grid-template-columns:1fr auto;gap:24px;align-items:end}.end{padding-bottom:0}.eg>div{padding-bottom:clamp(36px,5vw,64px)}.end p{font-size:20px;margin:12px 0 22px}.eg img{max-height:280px}
.end .mini{font-size:15px;margin:20px 0 0}
dialog{border:0;padding:8px;background:none;max-width:min(96vw,760px);max-height:98dvh}dialog::backdrop{background:#1d0b2be8}dialog img{max-height:80dvh;margin:auto;border-radius:16px}dialog .row{justify-content:center;margin-top:14px;padding-bottom:8px}
@media(max-width:900px){.hg{grid-template-columns:1fr}.hg>div:first-child{padding-bottom:0}.sc{min-height:340px;max-width:460px;width:100%;margin:auto}.pan{grid-template-columns:1fr}.po{max-width:240px;margin:auto}.can{grid-template-columns:1fr 1fr}.pp{grid-template-columns:1fr}.pp>img{max-height:260px;object-position:50% 25%}.sg{grid-template-columns:1fr 1fr}.wks{grid-template-columns:repeat(3,1fr)}.wks.n4{grid-template-columns:repeat(2,1fr)}.pg{grid-template-columns:1fr}.pg>img{display:none}}
@media(max-width:560px){.sk,.can,.ft,.sg{grid-template-columns:1fr}.ft div:last-child:nth-child(odd){grid-column:auto}.lv a{padding:8px 12px}.op .pic{width:calc(50% - 7px);height:130px}.bd{grid-template-columns:1fr}.bd div{height:auto!important;flex-direction:row;justify-content:start;gap:12px;padding:8px 16px;border-radius:16px}.bd span{margin-left:auto}.eg{grid-template-columns:1fr}.eg img{margin:auto;max-height:200px}.eg>div{padding-bottom:0}.hero .btn,.end .btn{width:100%}.sc{margin-top:26px}.sw{display:flex}.sw button{flex:1;padding-inline:8px}.sc{min-height:290px}}
.cl{position:absolute;left:0;top:var(--y);width:var(--w);opacity:.85;color:#fff;z-index:0}.tw{position:absolute;z-index:0;color:#ffcf24}
#cf{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:9}#cf i{position:absolute;width:12px;height:16px;border-radius:3px}
@media(prefers-reduced-motion:no-preference){
.sc .f{animation:f 4s ease-in-out infinite}@keyframes f{50%{transform:translateY(-14px) rotate(4deg)}}
.sc .k{animation:in .9s cubic-bezier(.3,1.5,.5,1) both,br 4.5s 1s ease-in-out infinite;transform-origin:50% 100%}@keyframes in{from{transform:translateY(70px) scale(.8)}}@keyframes br{50%{transform:scale(1.015,.985)}}
.sc .wg{animation:wg 3s 1s ease-in-out infinite;transform-origin:50% 100%}@keyframes wg{0%,60%,100%{transform:none}70%{transform:rotate(-7deg)}80%{transform:rotate(6deg)}90%{transform:rotate(-3deg)}}
.sc .bo{animation:bo 1.5s cubic-bezier(.5,0,.8,.6) infinite alternate-reverse}@keyframes bo{from{transform:translateY(-90px) rotate(70deg)}to{transform:none}}
.sc .rk{animation:rk 3.4s ease-in-out infinite}@keyframes rk{50%{transform:translate(14px,-18px)}}
.bub{animation:pop .6s .5s cubic-bezier(.3,1.7,.5,1) both}@keyframes pop{from{transform:scale(.5);opacity:0}}
.cl{animation:dr var(--t) linear infinite;animation-delay:var(--d)}@keyframes dr{from{transform:translateX(-30vw)}to{transform:translateX(105vw)}}
.tw{animation:tw 2.4s ease-in-out infinite;animation-delay:var(--d)}@keyframes tw{50%{transform:scale(.6) rotate(25deg);opacity:.35}}
.hills path:first-child{animation:hl 7s ease-in-out infinite alternate}@keyframes hl{to{transform:translateY(-9px)}}
.btn:hover::after,.wks button:hover::after{animation:sh .8s}.btn.go::after{animation:sh 4s 1.5s infinite}@keyframes sh{40%,100%{left:125%}}
.go{animation:gl 2.6s ease-in-out infinite}@keyframes gl{50%{box-shadow:inset 0 2px 1px rgba(255,255,255,.8),0 0 0 9px rgba(var(--b),.2),0 14px 30px rgba(var(--b),.5)}}
.rv{animation:rv .7s cubic-bezier(.25,1.3,.5,1) both;animation-delay:var(--w,0s)}@keyframes rv{from{transform:translateY(38px) scale(.95)}}
.pan.on{animation:pn .45s cubic-bezier(.3,1.4,.5,1)}@keyframes pn{from{transform:scale(.95)}}.pan.on .sk div,.pan.on .po,.pp.on .ft div{animation:rv .5s cubic-bezier(.3,1.4,.5,1) both}.sk div:nth-child(2),.ft div:nth-child(2n){animation-delay:.07s!important}.sk div:nth-child(3){animation-delay:.14s!important}.sk div:nth-child(4){animation-delay:.21s!important}
.op .bad{animation:sk .4s}@keyframes sk{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}.op .ok{animation:jp .6s}@keyframes jp{40%{transform:translateY(-16px) scale(1.06)}}
.op .pic{transition:transform .2s}.op .pic:hover img{transform:scale(1.1) rotate(-4deg)}.op .pic img{transition:transform .2s}
#sp.snd svg{animation:sp .5s ease-in-out infinite alternate}@keyframes sp{to{transform:scale(1.35)}}
#cf i{animation:cf var(--t) cubic-bezier(.2,.6,.6,1) forwards}@keyframes cf{to{transform:translate(var(--x),105vh) rotate(var(--r))}}
.ft div,.can div{transition:transform .2s}.ft div:hover,.can div:hover{transform:translateY(-5px)}.pg>img,.eg img{animation:f 5s ease-in-out infinite}.eg img{animation-name:br}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}html{scroll-behavior:auto}#cf{display:none}}
#pz{position:fixed;right:14px;bottom:12px;z-index:20;width:270px;display:flex;flex-direction:column;align-items:center;pointer-events:none}#pz>*{pointer-events:auto}
#pz-c{padding:0;background:none;width:150px;height:165px;position:relative;filter:drop-shadow(0 10px 14px #2a154040)}#pz-c canvas,#pz-c img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}#pz.ready #pz-c img{display:none}
#pz-h{font-size:16px;line-height:1.25;background:#fff;color:var(--ink);border-radius:18px;padding:9px 15px;box-shadow:0 6px 18px #2a154038;margin-top:-6px}
#pz-k{width:100%;background:linear-gradient(#ffffffe6,#fffffff2);border:1.5px solid #fff;border-radius:26px;padding:14px 14px 12px;box-shadow:0 14px 40px #2a154052;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);margin-top:-14px;color:var(--ink)}
#pz-t{font-size:19px;line-height:1.35;font-weight:600;min-height:104px;max-width:none;text-align:center;display:flex;flex-wrap:wrap;gap:0 .28em;align-content:center;justify-content:center}#pz-t span{color:#8d7f99;border-radius:7px;transition:color .15s}#pz-t .was{color:var(--ink)}#pz-t .on{color:var(--pink)}
#pz-l{height:7px;border-radius:9px;background:#eadff0;margin:10px 0;overflow:hidden}#pz-b{height:100%;width:0;background:var(--pink);border-radius:9px;transition:width .3s}
#pz-r1{display:grid;grid-template-columns:1fr 1fr;gap:8px}#pz-r1 .btn{min-height:44px;padding:6px 4px;font-size:15px;gap:5px;white-space:nowrap}#pz-r1 svg{width:14px;height:14px;flex:none}
#pz[data-m=idle] #pz-k,#pz:not([data-m=idle]) #pz-h{display:none}#pz[data-m=idle]{width:200px}#pz:not([data-m=tour]) #pz-l{visibility:hidden;margin:4px 0}
.pz-hl{outline:5px solid var(--pink);outline-offset:6px;border-radius:22px;transition:outline-offset .3s}#wk .pz-hl{border-radius:32px}
@media(min-width:1180px){body{transition:padding .4s}body.touring{padding-right:300px}#pz[data-m=tour]{top:0;right:0;bottom:0;width:300px;padding:16px;justify-content:center;background:linear-gradient(var(--a),var(--a2));box-shadow:-10px 0 30px #2a154030}#pz[data-m=tour] #pz-c{width:250px;height:275px}#pz[data-m=tour] #pz-t{min-height:190px;font-size:21px}.touring .hills{width:100%}}
@media(max-width:700px){#pz:not([data-m=idle]){left:8px;right:8px;bottom:8px;width:auto;display:block}#pz:not([data-m=idle]) #pz-c{position:absolute;left:2px;bottom:calc(100% - 100px);width:104px;height:116px;z-index:1}#pz-k{margin:0;padding:12px;border-radius:24px}#pz-t{min-height:88px;font-size:17px;margin-left:98px;text-align:left;justify-content:flex-start}#pz-r1{grid-template-columns:repeat(2,1fr)}#pz-r1 .btn{min-height:42px;font-size:15px}#pz-c{width:100px;height:112px}#pz[data-m=idle]{width:150px;right:4px;bottom:6px}#pz-h{font-size:14px;padding:7px 12px}.touring .end{padding-bottom:240px}}
</style></head><body class="pre">
<header class="band hero"><svg class="cl" style="--y:12%;--w:150px;--t:60s;--d:-8s" viewBox="0 0 100 50" aria-hidden="true"><path fill="currentColor" d="M22 48a17 17 0 0 1 0-33 24 24 0 0 1 45-3 18 18 0 0 1 12 36z"/></svg><svg class="cl" style="--y:30%;--w:100px;--t:80s;--d:-50s" viewBox="0 0 100 50" aria-hidden="true"><path fill="currentColor" d="M22 48a17 17 0 0 1 0-33 24 24 0 0 1 45-3 18 18 0 0 1 12 36z"/></svg><svg class="cl" style="--y:52%;--w:120px;--t:70s;--d:-30s" viewBox="0 0 100 50" aria-hidden="true"><path fill="currentColor" d="M22 48a17 17 0 0 1 0-33 24 24 0 0 1 45-3 18 18 0 0 1 12 36z"/></svg><div class="in"><div class="top"><a class="logo" href="%%HOME%%"><img src="%%A%%logo.webp" alt="Easy Peasy English"></a><nav class="lv" aria-label="Levels"><a href="%%PRE%%" aria-current=page>Pre A1</a><a href="%%A1%%">A1</a><a href="%%A2%%">A2</a></nav></div>
<div class="hg"><div><span class="age">Ages 3 To 5</span><h1>First Words, First Sounds, Big Smiles</h1><p>A 12-week English and phonics course where little ones talk, sing, play and learn their letter sounds.</p><div class="row"><a class="btn go" href="%%ENROLL%%">Enroll Now</a><a class="btn y" href="https://wa.me/923162138218?text=Assalam%20o%20Alaikum%21%20I%20want%20to%20book%20a%20trial%20class%20for%20the%20Pre%20A1%20course%20%28Ages%203%20To%205%29.">Book A Trial Class</a><a class="btn w" href="#weeks">See The Weeks</a><button class="btn g listen">Peasy Se Sunein</button></div></div>
<div class="sc"><img class="k" src="%%A%%art/pre-hero.webp" alt="" style="width:60%;left:16%;bottom:0"><img class="wg" src="%%A%%art/lion.webp" alt="" style="width:23%;right:0;bottom:4%"><img class="f" src="%%A%%art/kite.webp" alt="" style="width:15%;right:7%;top:3%"><img class="bo" src="%%A%%art/ball.webp" alt="" style="width:16%;left:-2%;bottom:5%"><div class="bub" style="left:2%;top:0">Hello! Let&rsquo;s play.</div></div></div></div>
<svg class="hills" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60Q240 0 560 46T1100 40T1440 56V120H0z" fill="var(--hill)"/><path d="M0 92Q360 40 760 84T1440 78V120H0z" fill="var(--hill2)"/></svg></header>
<div class="band facts"><div class="in" id="facts"></div></div>
<main>
<section class="band" id="weeks"><div class="in"><h2>What Your Child Learns</h2><p style="margin-top:8px">Tap a week to see its words, skills and poster.</p><div id="wk"></div></div></section>
<section class="band play" id="try"><div class="in"><h2>Try A Mini Game</h2><p style="margin-top:8px">Let your child listen, look and tap the right picture.</p><div class="game pg"><div id="game" aria-live="polite"></div><img src="%%A%%art/jump.webp" alt=""></div></div></section>
<section class="band"><div class="in"><h2>By The End Of The Course</h2><div class="can" id="can"></div></div></section>
<section class="band por" id="portal"><div class="in"><h2>Your Learning Portal</h2><p style="margin-top:8px">Lessons, homework and progress in one place. Parents and students each have their own login.</p>
<div class="sw" role="tablist"><button role="tab" id="t0" aria-controls="p0" aria-selected="true">For Parents</button><button role="tab" id="t1" aria-controls="p1" aria-selected="false">For Students</button></div>
<div class="pp" id="p0" role="tabpanel"><img src="%%A%%art/mum.webp" alt="A mother with her phone and laptop" style="object-position:42% 50%"><div class="ft"></div></div><div class="pp" id="p1" role="tabpanel" hidden><img src="%%A%%art/girl.webp" alt="A happy student"><div class="ft"></div></div>
<h3 style="margin-top:40px;font-size:30px">Stars Turn Into Badges</h3><p style="margin-top:4px">Every quiz and game gives up to 3 stars.</p><div class="bd" id="bd"></div>
<div class="row" style="margin-top:34px"><a class="btn y" href="%%LOGIN%%">Open The Learning Portal</a></div></div></section>
<section class="band"><div class="in"><h2>All Outline Posters</h2><p style="margin-top:8px">Tap a poster to read it large.</p><div class="gal" id="gal"></div></div></section>
<section class="band sup"><div class="in"><h2>How We Support Families</h2><div class="sg" id="sg"></div></div></section>
<section class="band"><div class="in"><h2 style="margin-bottom:20px">Questions Parents Ask</h2><div id="faq"></div></div></section>
</main>
<footer class="band end"><div class="in eg"><div><h2>Ready To Start Pre A1?</h2><p>Enroll online, or message us on WhatsApp at +92 316 2138218 to book a trial class.</p><div class="row"><a class="btn go" href="%%ENROLL%%">Enroll Now</a><a class="btn y" href="https://wa.me/923162138218?text=Assalam%20o%20Alaikum%21%20I%20want%20to%20book%20a%20trial%20class%20for%20the%20Pre%20A1%20course%20%28Ages%203%20To%205%29.">Book A Trial Class</a></div><p class="mini">CEFR and Cambridge names are used as a level guide only.</p></div><img src="%%A%%art/pre-hero.webp" alt=""></div></footer>
<aside id="pz" data-m="idle" data-three="%%A%%three.min.js" aria-label="Peasy, your guide"><button id="pz-c" aria-label="Peasy: tour shuru karein ya rokein"><img src="%%A%%art/peasy.webp" alt=""><canvas id="pz-cv" aria-hidden="true"></canvas></button><button id="pz-h"></button><div id="pz-k"><p id="pz-t"></p><div id="pz-l"><div id="pz-b"></div></div><div id="pz-r1"><button class="btn b" id="pz-p"></button><button class="btn g" id="pz-n"></button><button class="btn p" id="pz-r"></button><button class="btn" id="pz-x"></button></div></div></aside>
<div id="cf" aria-hidden="true"></div>
<dialog id="dlg" aria-label="Outline poster"><img id="big" alt=""><div class="row"><button class="btn b" id="pv">Previous</button><button class="btn g" id="nx">Next</button><button class="btn" id="cl">Close</button></div></dialog>
<script data-no-optimize="1" data-no-defer="1" data-cfasync="false">{
// Course content shown on the level pages. p = poster number in that level's PDF
const L={
'pre':{k:'pre',n:'Pre A1',age:'Ages 3 To 5',t:'English Language And Phonics',len:'12 Weeks',cam:'Starters',guide:3,
 can:['Understands simple words and songs, and follows 2 to 3 step instructions','Greets people, says their name and asks politely in short sentences','Knows the letters and says their sounds, blends and digraphs','Traces letters and shapes, ready to write'],
 w:[['Week 1 And 2','First English, Short Vowels And Basic Consonants',4,{Words:'Hello, Bye, Please, Thank You, Mama, Papa, Ball, Cat, Dog',Phonics:'a e i o u, b c d f g',Speaking:'What is your name? May I come in?',Activities:'Sound hunt, flashcards, hello song'},'Greets and responds in English with manners'],
 ['Week 3 And 4','Letters And Early Sound Building',5,{Words:'Hat, Jar, Kite, Lion, Milk, Nest, Pen',Phonics:'h j k l m, n p q r s',Speaking:'Can I have that pencil? Here you go.',Activities:'Object hunt, letter tracing, playdough letters'},'Connects sounds with objects correctly'],
 ['Week 5 And 6','Full Alphabet And Digraphs',6,{Words:'Fish, Goat, Toy, Hat, Big, Small, Nice',Phonics:'t v w x y, sh ch th wh ph',Speaking:'Can I play? Yes, let\u2019s play.',Activities:'Puppet play, sound storytelling'},'Uses polite English in play'],
 ['Week 7 And 8','Blends And Sound Combinations',7,{Words:'Jump, Run, Clap, Play, Ball, Toy',Phonics:'st bl gr fr pl, ck ee oo all ing',Speaking:'Let\u2019s play together. You are my friend.',Activities:'Action games, bead building, sound matching'},'Starts combining sounds into words'],
 ['Week 9 And 10','Advanced Phonics And Word Building',8,{Words:'Apple, Banana, Milk, Bread, Happy, Sad, Tired',Phonics:'a_e i_e o_e u_e ar, br cr dr tr sm',Speaking:'Are you hungry? Yes, I am.',Activities:'Food role-play, feeling chart'},'Speaks short sentences confidently'],
 ['Week 11 And 12','Final Blends, Revision And Confidence',9,{Words:'Bag, Book, Chair, Teacher, and a review',Phonics:'sn sp sw tw cl, then all sounds',Speaking:'Can I help? Thank you!',Project:'30-second Show And Tell'},'Introduces themselves confidently']]},
'a1':{k:'a1',n:'A1',age:'Ages 6 To 9',t:'English Foundations',len:'2 Months',cam:'Movers',guide:2,extra:[['60 Minutes','each class'],['4 Days A Week','Monday to Thursday']],
 can:['Follows short, slow talk about home, family and daily life','Introduces the family, asks and answers simple questions','Reads short sentences and simple stories with picture help','Writes short sentences and a simple story'],
 w:[['Week 1 And 2','Home, Family And Numbers',3,{Listening:'Family stories, number songs and counting chants',Speaking:'Introduce my family, ask \u201cHow many?\u201d',Reading:'Sight words and short sentences',Writing:'Capital letters, full stops, numbers in words'},'Talks about family and names the rooms at home'],
 ['Week 3 And 4','Nouns, Verbs And Adjectives',4,{Listening:'Stories, body-part songs, grammar games',Speaking:'Act out verbs, use opposites',Reading:'Find nouns and verbs, meet pronouns',Writing:'List naming words, describe objects'},'Mid-term assessment at the end of Week 4'],
 ['Week 5 And 6','Sentence Building And Expression',5,{Listening:'Stories about my day, time words',Speaking:'Questions with What, Where and Who',Reading:'Short stories, fill in the blanks',Writing:'Start a journal, write short stories'},'Asks and answers basic questions'],
 ['Week 7 And 8','Review, Creativity And Presentation',6,{Listening:'Review stories, listen to presentations',Speaking:'Present a short story, group discussion',Reading:'Passages with comprehension questions',Writing:'A full story with drawings'},'Final assessment at the end of Week 8']]},
'a2':{k:'a2',n:'A2',age:'Ages 10 To 13',t:'English Fluency',len:'8 Weeks',cam:'Flyers',guide:3,
 can:['Follows the main points of clear talks and stories, and takes notes','Talks about past, present and future, and supports an opinion','Understands short articles and finds the main idea','Writes connected paragraphs and a short essay'],
 w:[['Week 1 And 2','Grammar, Vocabulary And Pronunciation',4,{Listening:'Hobbies and sports clips, word stress',Speaking:'Opinions with \u201cbecause\u201d, tongue twisters',Reading:'Context clues, prefixes and suffixes',Writing:'5 to 7 sentence paragraphs'},'Builds longer sentences and clear paragraphs'],
 ['Week 3 And 4','Present, Past And Future',5,{Listening:'Tense-based stories and time clues',Speaking:'Speak in all three tenses, role-play',Reading:'Sort verbs by tense',Writing:'My Weekend Diary'},'Tells a short story using all 3 tenses'],
 ['Week 5 And 6','Fluency And Creative Thinking',6,{Listening:'Dialogues with idioms, short video clips',Speaking:'Real-life situations, short debates',Reading:'Comprehension and figurative language',Writing:'A story with idioms, dialogue punctuation'},'Speaks for 30 seconds without stopping'],
 ['Week 7 And 8','Advanced Communication And Showcase',7,{Listening:'Speeches and podcasts, note-taking',Speaking:'1-minute video speech, group discussions',Reading:'Articles: structure, tone and theme',Writing:'Essay, opinion paragraph, class newsletter'},'Gives a 1-minute speech on camera']]}};

const K='pre',v=L[K],IMG=["%%A%%posters/pre-01.webp", "%%A%%posters/pre-02.webp", "%%A%%posters/pre-03.webp", "%%A%%posters/pre-04.webp", "%%A%%posters/pre-05.webp", "%%A%%posters/pre-06.webp", "%%A%%posters/pre-07.webp", "%%A%%posters/pre-08.webp", "%%A%%posters/pre-09.webp", "%%A%%posters/pre-10.webp", "%%A%%posters/pre-11.webp"],PIC={"cat": "%%A%%art/cat.webp", "dog": "%%A%%art/dog.webp", "ball": "%%A%%art/ball.webp", "lion": "%%A%%art/lion.webp", "kite": "%%A%%art/kite.webp"};
const $=i=>document.getElementById(i),map=(a,f)=>a.map(f).join('');
const ic=(d,f)=>`<svg viewBox="0 0 24 24" fill="${f?'currentColor':'none'}" stroke="currentColor" stroke-width="${f?0:2.3}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const D={Listening:'<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="7" rx="2"/><rect x="17" y="14" width="4" height="7" rx="2"/>',Speaking:'<path d="M4 4h16v12h-8l-5 4v-4H4z"/><path d="M8 9h8M8 12h5"/>',Reading:'<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>',Writing:'<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M13 7l4 4"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',bars:'<path d="M5 20v-7M12 20V5M19 20v-11"/>',star:'<path d="M12 3l2.8 5.8 6.2.8-4.6 4.4 1.2 6.3L12 17.200l-5.600 3.100 1.200-6.300L3 9.600l6.200-.8z"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4"/>',vid:'<rect x="3" y="6" width="12" height="12" rx="3"/><path d="M15 11l6-4v10l-6-4z"/>',bell:'<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0"/>',game:'<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M8 10v5M5.500 12.500h5M16 11h.01M18.500 14h.01"/>',phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',up:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>'};
D.Words=D.Reading;D.Phonics=D.Listening;D.Activities=D.star;D.Project=D.star;
const T={Listening:'#1677d2',Speaking:'#1f8a3b',Reading:'#8a3ab9',Writing:'#d24a00',Words:'#8a3ab9',Phonics:'#1677d2',Activities:'#d24a00',Project:'#d24a00'};
const W=[["#c9184a", "#7f0c2c"], ["#1f8a3b", "#125a25"], ["#6a35c9", "#40198a"], ["#1677d2", "#0b4a8a"], ["#d24a00", "#8a3000"], ["#8a2a9b", "#561362"]];
const cap=s=>/assess/.test(s)?s+'.':'Your child '+s[0].toLowerCase()+s.slice(1)+'.';
$('facts').innerHTML=map([[v.len,'course length'],...(v.extra||[]),[v.n,'CEFR level'],[v.cam,'similar Cambridge level'],['Live Online','with a teacher']],f=>`<div><b>${f[0]}</b>${f[1]}</div>`);
$('wk').innerHTML=`<div class="wks n${v.w.length}" style="--n:${v.w.length}" role="tablist">${map(v.w,(w,i)=>`<button role="tab" id="w${i}" aria-controls="wp${i}" aria-selected="${!i}" style="--c:${W[i][0]};--r:${[1,3,5].map(x=>parseInt(W[i][0].slice(x,x+2),16))}">Week<b>${w[0].replace('Week ','').replace(' And ','\u2013')}</b></button>`)}</div>`+map(v.w,(w,i)=>`<div class="pan" id="wp${i}" role="tabpanel" aria-labelledby="w${i}" style="--c:${W[i][0]}" ${i?'hidden':''}><div><small>${w[0]}</small><h3>${w[1]}</h3><div class="sk">${map(Object.entries(w[3]),([a,b])=>`<div style="--t:${T[a]}"><b>${ic(D[a])}${a}</b>${b}</div>`)}</div><p class="win">${cap(w[4])}</p><div class="row">${i?`<button class="btn w" data-w="${i-1}">Previous Week</button>`:''}${i<v.w.length-1?`<button class="btn y" data-w="${i+1}">Next Week</button>`:'<a class="btn y" href="%%ENROLL%%">Enroll Now</a>'}</div></div><button class="po" data-p="${w[2]-1}"><img loading="lazy" src="${IMG[w[2]-1]}" alt="${w[0]} poster">Open The Poster</button></div>`);
const week=(n,f)=>v.w.forEach((_,i)=>{$('w'+i).setAttribute('aria-selected',i===n);$('wp'+i).hidden=i!==n;$('wp'+i).classList.toggle('on',i===n);if(f&&i===n)$('w'+i).focus({preventScroll:true})});
$('wk').addEventListener('click',e=>{const t=e.target.closest('[role=tab]'),b=e.target.closest('[data-w]');if(t)week(+t.id.slice(1));if(b){week(+b.dataset.w,1);$('weeks').scrollIntoView()}});
$('can').innerHTML=map(v.can,(c,i)=>{const s=['Listening','Speaking','Reading','Writing'][i];return`<div style="--t:${T[s]}">${ic(D[s])}<h3>${s}</h3><p>${c}.</p></div>`});
const ft=a=>map(a,([i,c,t,d])=>`<div><i style="--t:${c};color:#fff">${ic(D[i])}</i><b>${t}</b><span>${d}</span></div>`);
const F=[[['user','#d81e63','Own Parent Login','See your own children in one account.'],['bars','#1677d2','Progress At A Glance','Lessons done, homework sent and homework waiting.'],['star','#d24a00','Skills Report',K==='pre'?'Marks for each skill, phonics included.':'Speaking, listening, reading, writing, vocabulary and grammar.'],['Reading','#8c2149','Monthly Report','Skills, new words, class habits and attendance, ready to print.'],['cal','#1f8a3b','Attendance','Classes joined, late or missed.'],['Speaking','#8a3ab9','Teacher Feedback','Comments on each piece of homework.'],['vid','#0c7c86','Class Recordings','Watch a recorded class again for a limited time.'],['bell','#b8860b','Class Day Notice','See when there is class today and when it is live.']],
[['vid','#d81e63','Live Class Room','Join the class right inside the portal.'],['lock','#1677d2','Step By Step Lessons','The teacher opens each lesson in order.'],['up','#d24a00','Written And Video Homework','Type it, send a photo or PDF, or record a video.'],['game','#1f8a3b','Quizzes And Games','Practice each skill and see the score at once.'],['star','#8a3ab9','My Scorecard','Stars, best scores and badges in one place.'],['phone','#0c7c86','Phone App','Add the portal to the home screen like an app.'],['Reading','#b8860b','Extra Practice','WordPower and English Games on our website. Practice tools, not classes.']]];
[0,1].forEach(i=>{document.querySelector('#p'+i+' .ft').innerHTML=ft(F[i]);$('t'+i).onclick=()=>[0,1].forEach(j=>{$('t'+j).setAttribute('aria-selected',i===j);$('p'+j).hidden=i!==j;$('p'+j).classList.toggle('on',i===j)})});
const star=c=>`<svg viewBox="0 0 24 24" fill="${c}" stroke="#2a1540" stroke-width="1.4" stroke-linejoin="round">${D.star}</svg>`;
$('bd').innerHTML=map([['Rising Star','Start here','#ff9cc2'],['Bronze Learner','15 stars','#eaa066'],['Silver Learner','45 stars','#d5dae3'],['Gold Learner','90 stars','#ffcf24'],['Diamond Champion','180 stars','#7fdcff']],([a,b,c],i)=>`<div style="--t:${c};height:${108+i*22}px">${star('#fff')}${a}<span>${b}</span></div>`);
$('sg').innerHTML=map([['Live Online Classes','A real teacher in every class, for families across Pakistan and abroad.'],['Small Groups','Up to 10 students in a group. One-on-one classes are available too.'],['Female Teachers','Caring teachers who guide your child step by step.'],['Regular Updates',{pre:'A weekly 1-minute progress video for parents.',a1:'Weekly parent feedback.',a2:'A WhatsApp voice note every Sunday.'}[K]],K==='a2'?['Urdu Support','Beginners can hear difficult ideas explained in Urdu.']:['Learning Through Play','Games, activities and real practice in class.'],['E-Certificate','Given when your child completes the course.']],([a,b])=>`<div><h3>${a}</h3><p>${b}</p></div>`);
$('faq').innerHTML=map([...[["Is Phonics A Separate Course?", "No. Phonics is taught inside Pre A1: letter sounds first, then blends and digraphs."], ["What Happens At The End?", "Your child gives a 30-second Show And Tell: name, age and something they like."]],['Do We Need A Special App?','No. The portal opens in the phone or computer browser, and you can add it to the home screen.'],['What Do CEFR And Cambridge Mean Here?','CEFR is an international scale for language levels. We use the names as a level guide. This is not an official Cambridge course.']],([a,b])=>`<details><summary>${a}</summary><p>${b}</p></details>`);
// posters
let at=0;const paint=()=>{at=(at+IMG.length)%IMG.length;$('big').src=IMG[at];$('big').alt=`${v.n} outline, page ${at+1} of ${IMG.length}`};
$('gal').innerHTML=map(IMG,(s,i)=>`<button data-p="${i}"><img loading="lazy" src="${s}" alt="${v.n} outline, page ${i+1}"></button>`);
document.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(b){at=+b.dataset.p;paint();$('dlg').showModal()}});
$('pv').onclick=()=>{at--;paint()};$('nx').onclick=()=>{at++;paint()};$('cl').onclick=()=>$('dlg').close();
$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};$('dlg').onkeydown=e=>{if(e.key==='ArrowLeft'){at--;paint()}if(e.key==='ArrowRight'){at++;paint()}};
// mini game
const SND={"ball": "%%A%%game/ball.mp3", "cat": "%%A%%game/cat.mp3", "dog": "%%A%%game/dog.mp3", "find-ball": "%%A%%game/find-ball.mp3", "kite": "%%A%%game/kite.mp3", "lion": "%%A%%game/lion.mp3", "where-cat": "%%A%%game/where-cat.mp3", "which-lion": "%%A%%game/which-lion.mp3", "yes-ball": "%%A%%game/yes-ball.mp3", "yes-cat": "%%A%%game/yes-cat.mp3", "yes-lion": "%%A%%game/yes-lion.mp3"},gs=new Audio(),say=k=>{if(!SND[k])return;const b=$('sp');gs.pause();gs.src=SND[k];gs.play().then(()=>b&&b.classList.add('snd')).catch(e=>{if(e.name!=='AbortError'){const f=document.querySelector('#game .fb');if(f&&!f.textContent)f.textContent='Sound could not play. Please check your volume and tap Listen again.'}})};
gs.onended=gs.onpause=()=>{const b=$('sp');if(b)b.classList.remove('snd')};
const Q=[{"q": "Where is the cat?", "l": "where-cat", "v": "yes-cat", "a": "cat", "pic": ["dog", "cat", "ball", "lion"], "y": "Yes! This is a cat."}, {"q": "Find the ball.", "l": "find-ball", "v": "yes-ball", "a": "ball", "pic": ["kite", "lion", "ball", "dog"], "y": "Yes! It is a ball."}, {"q": "Which one is the lion?", "l": "which-lion", "v": "yes-lion", "a": "lion", "pic": ["cat", "dog", "kite", "lion"], "y": "Great! That is the lion."}],g=$('game');let n=0,ok=0,first=1,put=[];
const mix=a=>a.map((x,i)=>[(i*7+3)%a.length,x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const stars=()=>`<div class="stars" role="img" aria-label="${ok} of ${Q.length} stars">${map(Q,(_,i)=>star(i<ok?'#ffcf24':'#eee6f2'))}</div>`;
const party=c=>{const cf=$('cf');cf.innerHTML=map([...Array(c)],(_,i)=>`<i style="left:${(i*37)%100}%;top:-${20+(i*53)%160}px;background:${['#d81e63','#ffcf24','#1677d2','#1f8a3b','#8a3ab9','#ff7a1a'][i%6]};--t:${1.6+(i%7)*.25}s;--x:${(i%9-4)*22}px;--r:${(i%5+2)*190}deg"></i>`);clearTimeout(party.t);party.t=setTimeout(()=>cf.innerHTML='',3600)};
const done=t=>{if(first)ok++;party(28);document.dispatchEvent(new CustomEvent('peasy',{detail:1}));g.querySelector('.fb').textContent=t;g.querySelector('.stars').outerHTML=stars();g.querySelectorAll('.op button').forEach(b=>b.disabled=1);const b=g.querySelector('.nxt');b.hidden=false;b.focus({preventScroll:true})};
const no=(b,t)=>{first=0;document.dispatchEvent(new CustomEvent('peasy',{detail:0}));b.classList.add('bad');b.disabled=1;const f=g.querySelector('.fb');f.textContent=t||'Good try. Choose again.'};
function draw(){first=1;put=[];if(n>=Q.length){party(90);g.innerHTML=`<p class="q">Well Done! You Got ${ok} Of ${Q.length} Stars.</p>${stars()}<div class="row" style="margin-top:20px"><button class="btn b" id="re">Play Again</button><a class="btn" href="%%ENROLL%%">Enroll Now</a></div>`;$('re').onclick=()=>{n=ok=0;draw()};return}
const q=Q[n];g.innerHTML=`<p class="q">${q.q}</p>${q.l?`<button class="btn b" id="sp" style="margin-bottom:18px">${ic(D.Listening)}Listen</button>`:''}${q.s?'<div class="line" id="ln"></div>':''}<div class="op">${q.pic?map(q.pic,p=>`<button class="pic" data-a="${p}" aria-label="${p}"><img src="${PIC[p]}" alt=""></button>`):map(q.s?mix(q.s.split(' ')):q.o,w=>`<button class="btn ${K==='a1'?'p':'b'}" data-a="${w}">${w}</button>`)}</div><p class="fb"></p>${stars()}<button class="btn g nxt" hidden style="margin-top:18px">${n<Q.length-1?'Next Question':'See My Stars'}</button>`;
if($('sp'))$('sp').onclick=()=>say(q.l);
g.querySelector('.nxt').onclick=()=>{n++;draw()};
g.querySelectorAll('.op button').forEach(b=>b.onclick=()=>{const a=b.dataset.a;
if(q.s){const w=q.s.split(' ');if(a===w[put.length]){put.push(a);b.style.visibility='hidden';b.disabled=1;$('ln').innerHTML=map(put,x=>`<span>${x}</span>`);if(put.length===w.length){done(q.y);say(q.v)}}else{first=0;g.querySelector('.fb').textContent='Good try. Which word comes next?'}}
else if(a===q.a){b.classList.add('ok');done(q.y);say(q.v)}else{no(b,q.n);if(q.pic)say(a)}})}
draw();
// Peasy's script for the course pages, in Roman Urdu. Change the words here, then run build.py.
// [id, what to point at (CSS selector), words, element to press first]
const PEASY=(()=>{
const lv={
pre:{hero:'Assalam o Alaikum! Main Peasy hoon. Chaliye, main aap ko Pre A1 course dikhati hoon. Ye 3 se 5 saal ke bachon ke liye hai.',
 facts:'Ye course 12 hafton ka hai. Har class live hoti hai, teacher ke saath. Level Pre A1 hai, jo Cambridge Starters se milta julta hai.',
 w:['Pehle do hafte: Hello, Bye, Please aur Thank You. Bacha a, e, i, o, u aur b, c, d, f, g ki awazein seekhta hai, aur tameez se jawab dena bhi.',
  'Hafta 3 aur 4: Hat, Jar, Kite aur Lion jaise lafz. H se S tak ki awazein, letters trace karna, aur "Can I have that pencil?" poochna.',
  'Hafta 5 aur 6: Fish aur Goat, Big aur Small. Alphabet mukammal hota hai, aur sh, ch, th jaisi mili hui awazein shuru hoti hain.',
  'Hafta 7 aur 8: Jump, Run, Clap! Bacha awazein jor kar lafz banana shuru karta hai, jaise st, bl aur gr.',
  'Hafta 9 aur 10: khane ki cheezein, aur Happy, Sad, Tired. Bacha chhote jumle bolne lagta hai, jaise "Are you hungry? Yes, I am."',
  'Hafta 11 aur 12: school ki cheezein aur saari awazon ki dohrai. Aakhir mein bacha 30 second ka Show And Tell karta hai!'],
 game:'Ye chhoti si game bachay se khilwayen. Listen dabayen, phir sahi tasveer par tap karein.',
 can:['Listening: bacha aasaan lafz aur songs samajhta hai, aur do teen step wali hidayat follow karta hai.','Speaking: bacha salam karta hai, apna naam batata hai, aur tameez se cheez maangta hai.','Reading: bacha letters pehchanta hai aur un ki awazein nikalta hai.','Writing: bacha letters aur shapes trace karta hai, taake likhne ke liye tayyar ho jaye.'],
 upd:'Parents ko har hafte bachay ki 1 minute ki progress video milti hai.',s4:'Learning Through Play: class mein games, activities aur asal practice hoti hai.'},
a1:{hero:'Assalam o Alaikum! Main Peasy hoon. Chaliye, main aap ko A1 course dikhati hoon. Ye 6 se 9 saal ke bachon ke liye hai.',
 facts:'Ye course 2 mahine ka hai. Hafte mein 4 din, Monday se Thursday, 60 minute ki live class. Level A1 hai, jo Cambridge Movers se milta julta hai.',
 w:['Pehle do hafte: ghar, family aur numbers. Bacha kehta hai "This is my brother", aur capital letter aur full stop lagana seekhta hai.',
  'Hafta 3 aur 4: nouns, verbs aur adjectives, games ke saath. Body parts, kapray aur opposites bhi. Hafta 4 ke aakhir mein mid-term assessment hoti hai.',
  'Hafta 5 aur 6: mera din, hafte ke din aur waqt. Bacha What, Where aur Who se sawal poochta hai, aur apna journal likhna shuru karta hai.',
  'Hafta 7 aur 8: jaghon ke naam aur mausam. Bacha apni poori kahani likhta hai aur sab ke saamne sunata hai. Phir final assessment.'],
 game:'Listen dabayen, phir lafzon ko sahi order mein tap karein, aur jumla banayen. Capital letter se shuru, full stop par khatam.',
 can:['Listening: bacha ghar, family aur rozana ki aasaan baatein samajhta hai.','Speaking: bacha apni family ka taaruf karwata hai, aur aasaan sawal poochta aur jawab deta hai.','Reading: bacha chhote jumle aur aasaan kahaniyan parhta hai, tasveeron ki madad se.','Writing: bacha chhote jumle aur ek aasaan kahani likhta hai.'],
 upd:'Parents ko har hafte bachay ki feedback milti hai.',s4:'Learning Through Play: class mein games, activities aur asal practice hoti hai.'},
a2:{hero:'Assalam o Alaikum! Main Peasy hoon. Chaliye, main aap ko A2 course dikhati hoon. Ye 10 se 13 saal ke bachon ke liye hai.',
 facts:'Ye course 8 hafton ka hai. Har class live hoti hai, teacher ke saath. Level A2 hai, jo Cambridge Flyers se milta julta hai.',
 w:['Pehle do hafte: lambe jumle, naye lafz aur saaf pronunciation. Bacha "because" ke saath apni raye deta hai, aur 5 se 7 jumlon ka paragraph likhta hai.',
  'Hafta 3 aur 4: present, past aur future. Bacha teeno tenses mein bolta hai, aur My Weekend Diary likhta hai.',
  'Hafta 5 aur 6: idioms, chhoti debates aur role-play. Bacha 30 second tak bina ruke bolta hai.',
  'Hafta 7 aur 8: camera par 1 minute ki speech, essay, aur class newsletter. Yahan bacha apna hunar dikhata hai!'],
 game:'Ye tense challenge try karein. Waqt batane wala lafz dekhein, aur sahi verb chunein.',
 can:['Listening: bacha baaton aur kahaniyon ke main points samajhta hai, aur notes leta hai.','Speaking: bacha past, present aur future mein baat karta hai, aur apni raye ki wajah batata hai.','Reading: bacha chhote articles samajhta hai, aur main idea nikalta hai.','Writing: bacha jure hue paragraphs aur ek chhota essay likhta hai.'],
 upd:'Parents ko har Sunday bachay ki progress ka WhatsApp voice note milta hai.',s4:'Urdu Support: beginners ko mushkil baat Urdu mein bhi samjhai jati hai.'}}[K];
const L=[['hero','header .hg>div',lv.hero],['facts','#facts',lv.facts]];
lv.w.forEach((t,i)=>L.push(['w'+i,'#wp'+i,t,'#w'+i]));
L.push(['game','#try .game',lv.game]);
lv.can.forEach((t,i)=>L.push(['can'+i,`#can>div:nth-child(${i+1})`,t]));
L.push(['portal','#portal .sw','Ye hai hamara Learning Portal. Lessons, homework aur progress, sab ek hi jagah. Parents aur student, dono ka apna login hota hai.','#t0']);
['Own Parent Login: aap ka apna login, jahan sirf aap ke apne bachay nazar aate hain.','Progress At A Glance: kitne lessons ho gaye, kitna homework bheja, aur kitna baqi hai.','Skills Report: har skill ke marks, taake pata chale bacha kahan acha hai aur kahan mehnat chahiye.','Monthly Report: har mahine ki report, jis mein skills, naye lafz, class ki aadatein aur attendance sab hai. Isay print bhi kar sakte hain.','Attendance: bacha kis class mein aaya, kab late hua, aur kaun si class miss hui.','Teacher Feedback: har homework par teacher ka comment.','Class Recordings: jo class record hui ho, wo portal mein kuch din tak dobara dekh sakte hain.','Class Day Notice: aaj class hai ya nahi, aur class live kab hai, sab portal par nazar aata hai.'].forEach((t,i)=>L.push(['par'+i,`#p0 .ft>div:nth-child(${i+1})`,t,'#t0']));
['Ab students ke liye! Live Class Room: bacha portal ke andar se hi class join karta hai.','Step By Step Lessons: teacher har lesson tarteeb se kholti hain.','Homework: likh kar, photo ya PDF bhej kar, ya video bana kar.','Quizzes And Games: har skill ki practice, aur score usi waqt.','My Scorecard: stars, best scores aur badges, sab ek jagah.','Phone App: portal ko phone ki home screen par app ki tarah laga lein.','Extra Practice: website par WordPower aur English Games bhi hain. Ye practice ke liye hain, class nahi.'].forEach((t,i)=>L.push(['stu'+i,`#p1 .ft>div:nth-child(${i+1})`,t,'#t1']));
L.push(['bd','#bd','Har quiz aur game par 3 stars tak milte hain. Stars barhte hain to badge bhi barhta hai: Bronze, Silver, Gold, aur phir Diamond Champion!']);
L.push(['gal','#gal','Ye course outline ke saare posters hain. Kisi bhi poster par tap karein, wo bara khul jayega.']);
['Live Online Classes: har class mein asli teacher, Pakistan mein bhi aur bahar bhi.','Small Groups: ek group mein sirf 10 students tak. One-on-one class bhi mil sakti hai.','Female Teachers: hamari teachers pyaar se, step by step samjhati hain.','Regular Updates: '+lv.upd,lv.s4,'E-Certificate: course mukammal hone par bachay ko e-certificate milta hai.'].forEach((t,i)=>L.push(['sg'+i,`#sg>div:nth-child(${i+1})`,t]));
L.push(['faq','#faq','Yahan parents ke aam sawal hain. Sawal par tap karein, jawab khul jayega.']);
L.push(['end','.end .eg>div','Bas, itna aasaan! Enroll Now dabayen, ya WhatsApp par trial class book karein. Main aap ka intezaar karungi!']);
return{lines:L,ok:'Shabash! Bilkul sahi jawab.',no:'Koi baat nahi, dobara koshish karein.',hi:'Mujhe tap karein, main sab samjhaungi!',bye:'Dobara sunna ho to mujhe tap karein.'};
})();

window.EPE_VOICE={};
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

const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('rv');io.unobserve(e.target)}}));
document.querySelectorAll('.can div,#p0 .ft div,.bd div,.gal button,.sg>div,details,.game,main h2').forEach(e=>{const i=[...e.parentElement.children].indexOf(e);if(!e.matches('h2,.game'))e.style.setProperty('--w',Math.min(i,6)*.07+'s');io.observe(e);e.addEventListener('animationend',x=>{if(x.animationName==='rv')e.classList.remove('rv')})});
}</script></body></html>
