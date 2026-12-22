// Run after build.py: node pdf.js (needs Playwright). Makes the PDFs here and the page pictures for the portal's "Download PDF".
// Prints the pages whose text runs into the footer ([] = all good).
const {chromium}=require('playwright');const fs=require('fs');const D=__dirname+'/';const P=D+'../../plugins/easy-peasy-lms/assets/guide/pages/';
const L=[['student-guide','Student-Portal-Guide','student'],['parent-guide','Parent-Portal-Guide','parent'],['join-guide','Portal-Join-Guide','join'],['benefits-guide','Portal-Benefits-Guide','benefits'],['teacher-guide','Teacher-Portal-Guide','teacher']];
(async()=>{fs.rmSync(P,{recursive:true,force:true});fs.mkdirSync(P,{recursive:true});const out={};const b=await chromium.launch();
await Promise.all(L.map(async([h,o,role])=>{const c=await b.newContext({viewport:{width:900,height:1240},deviceScaleFactor:1.2});const p=await c.newPage();await p.goto('file://'+D+h+'.html');await p.evaluate(()=>document.fonts.ready);
console.log(h,JSON.stringify(await p.$$eval('.pg',x=>x.map((s,i)=>{const f=s.querySelector('.ft').getBoundingClientRect().top;const m=Math.max(...[...s.children].filter(c=>!c.classList.contains('ft')).map(c=>c.getBoundingClientRect().bottom));return m>f-6?[i+1,Math.round(m-f)]:0}).filter(Boolean))));
await p.pdf({path:D+o+'.pdf',width:'900px',height:'1240px',printBackground:true});
const pages=await p.$$eval('.pg',x=>x.map((s,i)=>{const r=s.getBoundingClientRect();const n=s.querySelector('.no');let pill=null;if(s.dataset.id){const q=n.getBoundingClientRect();pill=[q.x-r.x+24,q.y-r.y+q.height/2];n.style.color='transparent';}s.querySelector('.ft span:last-child').style.visibility='hidden';return {id:s.dataset.id||'_'+i,pre:s.dataset.pre||'',pill,y:r.y+scrollY}}));
for(let i=0;i<pages.length;i++){const g=pages[i];g.file=role+'-'+(i+1)+'.jpg';await p.screenshot({path:P+g.file,type:'jpeg',quality:64,fullPage:true,clip:{x:0,y:g.y,width:900,height:1240}});delete g.y;}
out[role]=pages;}));
fs.writeFileSync(P+'pages.json',JSON.stringify(out));await b.close()})()
