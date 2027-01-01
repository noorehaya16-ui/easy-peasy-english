// node words.js VIDEO.json OUT_FOLDER : all words of a long video as see-through 1920x1080 layers.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..'),b=(f,t)=>`data:${t};base64,`+fs.readFileSync(path.join(R,f)).toString('base64');
(async()=>{const d=JSON.parse(fs.readFileSync(process.argv[2])),out=process.argv[3],F='plugins/easy-peasy-social/assets/fonts/',br=await chromium.launch(),p=await br.newPage({viewport:{width:1920,height:1080}});fs.mkdirSync(out,{recursive:true});
await p.setContent(`<style>@font-face{font-family:F;src:url(${b(F+'fredoka.woff2','font/woff2')});font-weight:300 700}@font-face{font-family:N;src:url(${b(F+'nunito.woff2','font/woff2')});font-weight:200 1000}
*{box-sizing:border-box;margin:0}html,body{background:transparent}body{width:1920px;height:1080px;overflow:hidden;font-family:N;color:#4a1a52}
.card{position:absolute;left:850px;top:130px;width:980px;height:800px;background:#fffdfb;border-radius:48px;box-shadow:0 24px 60px #2a0d3055,0 0 0 10px #ffffff66}
.bar{position:absolute;left:0;top:0;right:0;height:104px;background:#682872;border-radius:48px 48px 0 0;color:#fff;font:600 44px/104px F;padding:0 52px;display:flex;justify-content:space-between}
.en{position:absolute;left:902px;width:880px;top:258px;height:210px;display:flex;align-items:center;font:600 104px/1.04 F;color:#bc3265;text-wrap:balance}
.ask{position:absolute;left:902px;width:880px;top:520px;font:800 50px N;color:#682872}
.ur{position:absolute;left:902px;width:880px;top:484px;background:#fbe3ec;border-radius:30px;padding:20px 34px;font:800 52px/1.2 N;color:#682872}.ur small{display:block;font:800 28px N;color:#bc3265;margin-bottom:2px}
.ex{position:absolute;left:902px;width:880px;top:652px;font:800 42px/1.24 N;color:#3b1442;text-wrap:balance}.ex b{color:#bc3265;font-weight:900}.exu{font:700 34px/1.25 N;color:#7a4a80;margin-top:14px;text-wrap:balance}
.logo{position:absolute;left:54px;top:44px;background:#fff;border-radius:22px;padding:12px 20px;height:96px;box-shadow:0 8px 20px #0003}.logo img{height:72px}
.big{position:absolute;left:850px;top:250px;width:980px;background:#682872;color:#fff;border-radius:48px;padding:64px;box-shadow:0 24px 60px #2a0d3066}.big h1{font:600 124px/1.04 F;text-wrap:balance}.big p{font:800 52px/1.25 N;margin-top:26px;color:#ffe0ee;text-wrap:balance}.big i{display:inline-block;font:800 34px N;background:#bc3265;border-radius:99px;padding:10px 30px;margin-bottom:26px}</style><div id=x></div>`);
await p.evaluate(()=>Promise.all(['600 99px F','800 50px N','700 30px N','900 40px N'].map(f=>document.fonts.load(f))));
const shot=async(name,html)=>{const bad=await p.evaluate(h=>{const x=document.getElementById('x');x.innerHTML=h;const en=x.querySelector('.en span');if(en){let s=104;const box=en.parentElement;while((en.offsetHeight>210||en.scrollWidth>880)&&s>50){s-=4;box.style.fontSize=s+'px'}}const ex=x.querySelector('.ex');return ex&&ex.getBoundingClientRect().bottom>912?ex.getBoundingClientRect().bottom:0},html);if(bad)console.log('TOO LOW',name,bad);await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));await p.screenshot({path:path.join(out,name+'.png'),omitBackground:true})};
await shot('logo',`<div class=logo><img src="${b('content/course-outlines/src/logo.png','image/png')}"></div>`);
for(const k of ['intro','mid','outro'])await shot(k,`<div class=big><i>Easy Peasy English</i><h1>${d[k].big}</h1><p>${d[k].sub}</p></div>`);
const N=d.items.length;for(let i=0;i<N;i++){const o=d.items[i];
await shot(i+'-a',`<div class=card><div class=bar><span>Idiom ${i+1}</span><span>${i+1} / ${N}</span></div></div><div class=en><span>${o.en}</span></div>`);
await shot(i+'-b',`<div class=ask>Matlab Kya Hai?</div>`);
await shot(i+'-c',`<div class=ur><small>Matlab</small>${o.ur}</div>`);
await shot(i+'-d',`<div class=ex>${o.ex}</div>`);
await shot(i+'-e',`<div class=ex><span style="visibility:hidden">${o.ex}</span><div class=exu>${o.exur}</div></div>`);}
await br.close();console.log('words ready',N)})();
