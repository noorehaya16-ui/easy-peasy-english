// node render.js reels/01-x.js out.mp4 [--audio voice.mp3] [--still 1,5,9]
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync,spawnSync}=require('child_process'),{chromium}=require('playwright');
const [,,reel,out,...o]=process.argv,opt=k=>{const i=o.indexOf(k);return i<0?null:o[i+1]};
const pz=fs.readFileSync(path.join(__dirname,'../../plugins/easy-peasy-mascot/assets/peasy.js'),'utf8');
const a=pz.indexOf('const S=new THREE.Scene()'),b=pz.indexOf('// letter blocks around the stage');if(a<0||b<0)throw Error('Peasy model not found');
const FPS=30,tmp=fs.mkdtempSync(path.join(os.tmpdir(),'reel-')),audio=opt('--audio');let env=null;
if(audio){const r=spawnSync('ffmpeg',['-v','error','-i',audio,'-f','s16le','-ac','1','-ar','24000','-'],{maxBuffer:1e9}).stdout,n=800;env=[];for(let i=0;i+n*2<=r.length;i+=n*2){let s=0;for(let k=0;k<n;k++){const v=r.readInt16LE(i+k*2)/32768;s+=v*v}env.push(Math.min(1,Math.sqrt(s/n)*5))}}
(async()=>{
 const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const open=async()=>{const p=await br.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.goto('file://'+path.join(__dirname,'stage.html'));await p.addScriptTag({path:path.join(__dirname,'../../plugins/easy-peasy-mascot/assets/three.min.js')});await p.evaluate(([s,e])=>{window.PEASY_SRC=s;window.ENV=e},[pz.slice(a,b),env]);await p.addScriptTag({path:path.join(__dirname,'scenery.js')});await p.addScriptTag({path:path.resolve(reel)});await p.addScriptTag({path:path.join(__dirname,'stage.js')});await p.evaluate(()=>document.fonts.ready);return p};
 const shot=async(p,t,f)=>{await p.evaluate(t=>draw(t),t);await p.screenshot({path:f,type:'jpeg',quality:93})};
 if(opt('--still')){const p=await open();for(const t of opt('--still').split(','))await shot(p,+t,`${out}-${t}.jpg`);return br.close()}
 const N=+(opt('--workers')||4),first=await open(),n=Math.round(await first.evaluate(()=>REEL.dur)*FPS);let i=0;
 await Promise.all([...Array(N)].map(async(_,w)=>{const p=w?await open():first;while(i<n){const k=i++;await shot(p,k/FPS,path.join(tmp,String(k).padStart(5,'0')+'.jpg'))}}));
 await br.close();
 execFileSync('ffmpeg',['-v','error','-y','-framerate',FPS,'-i',path.join(tmp,'%05d.jpg'),...(audio?['-i',audio]:[]),'-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',...(audio?['-c:a','aac','-b:a','160k','-af','apad','-t',String(n/FPS)]:[]),out]);
 fs.rmSync(tmp,{recursive:true});console.log(out,n/FPS+'s');
})();
