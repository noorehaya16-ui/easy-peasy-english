// node render.js 01-ammi-ki-daant.json OUT_FOLDER : makes 1080x1350 JPEG slides for Instagram and Facebook.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..'),b=(f,t)=>`data:${t};base64,`+fs.readFileSync(path.join(R,f)).toString('base64');
(async()=>{const d=JSON.parse(fs.readFileSync(process.argv[2])),out=process.argv[3];fs.mkdirSync(out,{recursive:true});const F='plugins/easy-peasy-social/assets/fonts/',br=await chromium.launch(),p=await br.newPage({viewport:{width:1080,height:1350}});
const N=d.slides.length;for(let i=0;i<N;i++){const s=d.slides[i],dark=!s.n;
await p.setContent(`<style>@font-face{font-family:F;src:url(${b(F+'fredoka.woff2','font/woff2')});font-weight:300 700}@font-face{font-family:N;src:url(${b(F+'nunito.woff2','font/woff2')});font-weight:200 1000}
*{box-sizing:border-box;margin:0}body{width:1080px;height:1350px;background:${dark?'#682872':'#fde9f1'};font-family:N;position:relative;overflow:hidden;color:${dark?'#fff':'#4a1a52'}}
.top{position:absolute;left:70px;right:70px;top:56px;display:flex;justify-content:space-between;align-items:center;font:700 34px N}.logo{background:#fff;border-radius:20px;padding:12px 20px;height:92px}.logo img{height:68px}
.w{position:absolute;left:70px;right:70px;top:190px}.tag{display:inline-block;background:#bc3265;color:#fff;border-radius:99px;padding:10px 30px;font:800 34px N}
h1{font:700 104px/1.04 F;margin-top:28px;text-wrap:balance}.sub{font:700 42px/1.3 N;margin-top:24px;text-wrap:balance}
.ur{font:800 50px/1.2 N;margin-top:26px}.en{font:700 88px/1.06 F;color:#bc3265;margin-top:16px;text-wrap:balance}.num{width:96px;height:96px;border-radius:50%;background:#682872;color:#fff;font:700 56px/96px F;text-align:center}
.pic{position:absolute;left:70px;right:70px;bottom:120px;height:${dark?560:570}px;background:#fff;border-radius:48px;overflow:hidden}.pic img{position:absolute;left:50%;bottom:-6px;transform:translateX(-50%);height:96%;max-width:98%;object-fit:contain;object-position:bottom}
.ft{position:absolute;left:0;right:0;bottom:44px;text-align:center;font:800 32px N;opacity:.9}</style>
<div class=top><span class=logo><img src="${b('content/course-outlines/src/logo.png','image/png')}"></span><span>${i+1} / ${N}</span></div>
<div class=w>${s.n?`<div class=num>${s.n}</div><div class=ur>${s.ur}</div><div class=en>${s.en}</div>`:`<span class=tag>${s.tag}</span><h1>${s.big}</h1><div class=sub>${s.sub}</div>`}</div>
<div class=pic><img src="${b('tools/reels3d/pictures/'+s.pic+'.png','image/png')}"></div><div class=ft>easypeasyeng.net</div>`);
await p.evaluate(()=>document.fonts.ready);const hit=await p.evaluate(()=>document.querySelector('.w').getBoundingClientRect().bottom>document.querySelector('.pic').getBoundingClientRect().top-10);if(hit)console.log('TOO LONG',i+1);
await p.screenshot({path:path.join(out,`${d.slug}-${i+1}.jpg`),type:'jpeg',quality:93})}await br.close()})();
