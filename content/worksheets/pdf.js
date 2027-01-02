const {chromium}=require('playwright'),p=require('path'),o=p.resolve(process.argv[2]);
(async()=>{const b=await chromium.launch(),g=await b.newPage({viewport:{width:794,height:1123},deviceScaleFactor:2});
await g.goto('file://'+o+'/worksheets.html');await g.evaluate(()=>document.fonts.ready);
console.log(await g.evaluate(()=>[...document.querySelectorAll('.page')].map(e=>{const k=[...e.querySelectorAll('*')].filter(x=>x.getBoundingClientRect().right>e.getBoundingClientRect().right-40).map(x=>x.tagName+x.className);return [e.scrollHeight,e.clientHeight,k.join()]})));
await g.pdf({path:o+'/Printable-Worksheets-Sample.pdf',preferCSSPageSize:true,printBackground:true});
let i=0;for(const e of await g.$$('.page'))await e.screenshot({path:`${o}/page${++i}.png`});await b.close()})()
