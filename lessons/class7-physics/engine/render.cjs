// node engine/render.cjs <lesson> <lang> [t1,t2,... for stills]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const [lesson,lang,stills]=process.argv.slice(2),FPS=30,W=4,root=path.join(__dirname,'..'),B=path.join(root,lesson,'build'),out=`${B}/f_${lang}`;
const mime={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css'};
const srv=http.createServer((q,r)=>{const f=path.join(root,path.normalize(decodeURIComponent(q.url.split('?')[0])));fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':mime[path.extname(f)]||'application/octet-stream'});r.end(b)})});
srv.listen(0,'127.0.0.1',async()=>{const D=JSON.parse(fs.readFileSync(`${B}/${lang}.json`)),url=`http://127.0.0.1:${srv.address().port}/engine/player.html?lesson=${lesson}&lang=${lang}${D.format==='vertical'?'&v=1':''}`,[vw,vh]=D.format==='vertical'?[1080,1920]:[1920,1080];fs.mkdirSync(out,{recursive:true});
 const n=Math.round(D.total*FPS),t0=Date.now();
 const jobs=stills?stills.split(',').map((t,i)=>[+t,`${B}/still_${lang}_${String(i).padStart(2,"0")}.jpg`]):[...Array(n)].map((_,i)=>[i/FPS,`${out}/${String(i).padStart(5,'0')}.jpg`]);let k=0;
 await Promise.all([...Array(stills?2:W)].map(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:vw,height:vh}});p.on('pageerror',e=>{console.error(e);process.exit(1)});p.on('console',m=>m.type()==='error'&&console.error(m.text()));await p.goto(url);await p.waitForFunction('window.ready',null,{timeout:40000});
  while(k<jobs.length){const [t,f]=jobs[k++];if(!stills&&fs.existsSync(f))continue;await p.evaluate(t=>renderAt(t),t);await p.screenshot({path:f+'.tmp',type:'jpeg',quality:93});fs.renameSync(f+'.tmp',f)}await b.close()}));
 console.log(jobs.length,'frames',((Date.now()-t0)/1000).toFixed(1)+'s');srv.close();
 if(!stills)process.exit(spawnSync('ffmpeg',['-y','-v','error','-framerate',''+FPS,'-i',`${out}/%05d.jpg`,'-i',`${B}/${lang}.wav`,'-c:v','libx264','-crf','19','-preset','fast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',path.join(root,lesson,`${path.basename(lesson)}-${lang}.mp4`)],{stdio:'inherit'}).status)});
