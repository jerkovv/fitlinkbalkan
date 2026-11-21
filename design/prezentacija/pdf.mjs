// Pravi PDF iz strane sa slajdovima: node pdf.mjs <url> <izlaz.pdf>
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join } from 'node:path';
const [url,out]=process.argv.slice(2);
const port=9400+Math.floor(Math.random()*400);
const ch=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${mkdtempSync(join(tmpdir(),'p-'))}`,'about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)); let u;
for(let i=0;i<100&&!u;i++){try{u=(await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t=>t.type==='page')?.webSocketDebuggerUrl}catch{} if(!u)await sleep(100);}
const ws=new WebSocket(u); await new Promise(r=>ws.addEventListener('open',r)); let id=0; const w=new Map();
ws.addEventListener('message',e=>{const m=JSON.parse(e.data); if(m.id&&w.has(m.id)){w.get(m.id)(m.result||m);w.delete(m.id)}});
const cmd=(method,params={})=>new Promise(r=>{const i=++id;w.set(i,r);ws.send(JSON.stringify({id:i,method,params}))});
await cmd('Page.enable'); await cmd('Runtime.enable');
await cmd('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
await cmd('Page.navigate',{url}); await sleep(2500);
await cmd('Runtime.evaluate',{expression:`Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode().catch(()=>0))]).then(()=>1)`,awaitPromise:true});
await sleep(800);
const r=await cmd('Page.printToPDF',{printBackground:true,preferCSSPageSize:true,paperWidth:20,paperHeight:11.25,marginTop:0,marginBottom:0,marginLeft:0,marginRight:0});
writeFileSync(out,Buffer.from(r.data,'base64')); console.log('PDF',out,Math.round(Buffer.from(r.data,'base64').length/1024),'KB');
ws.close(); ch.kill();
