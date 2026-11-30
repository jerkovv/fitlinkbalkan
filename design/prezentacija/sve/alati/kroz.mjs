// Otvara prezentaciju u Chrome-u. node alati/kroz.mjs meri <html> <izlaz.json>   |   node alati/kroz.mjs snimi <html> <folder> [id,id,...]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os'; import { join, resolve } from 'node:path';
const [rez, ulaz, izlaz, koji] = process.argv.slice(2);
const port = 9800 + Math.floor(Math.random() * 180);
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'p-'))}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let u;
for (let i = 0; i < 100 && !u; i++) { try { u = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!u) await sleep(100); }
const ws = new WebSocket(u); await new Promise(r => ws.addEventListener('open', r)); let id = 0; const w = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && w.has(m.id)) { w.get(m.id)(m.result || m); w.delete(m.id) } });
const cmd = (method, params = {}) => new Promise(r => { const i = ++id; w.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) });
const ev = async expression => { const r = await cmd('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result?.value };
await cmd('Page.enable'); await cmd('Runtime.enable');
await cmd('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await cmd('Page.navigate', { url: 'file://' + resolve(ulaz) }); await sleep(1200);
await ev(`document.fonts.ready.then(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>0)))).then(()=>1)`);
await ev(`(()=>{const s=document.createElement('style');s.textContent='#scena>section.akt{animation:none!important}.ui{display:none!important}';document.head.appendChild(s);document.getElementById('scena').style.setProperty('--s',1);})()`);
const ids = await ev(`[...document.querySelectorAll('#scena>section')].map(s=>s.id)`);
const pokazi = i => ev(`(()=>{document.querySelectorAll('#scena>section').forEach(s=>s.classList.toggle('akt',s.id===${JSON.stringify(i)}));return 1})()`);
if (rez === 'snimi') {
  mkdirSync(izlaz, { recursive: true });
  const lista = koji ? koji.split(',') : ids;
  for (const i of lista) {
    await pokazi(i); await sleep(60);
    const r = await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 86, clip: { x: 0, y: 0, width: 1920, height: 1080, scale: 1 } });
    const n = String(ids.indexOf(i) + 1).padStart(3, '0');
    writeFileSync(join(izlaz, `${n}-${i}.jpg`), Buffer.from(r.data, 'base64'));
  }
  console.log('snimljeno', lista.length);
} else {
  const MERI = `(()=>{
    const s=document.querySelector('#scena>section.akt'), nalazi=[], R=(r)=>[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)];
    const tekstovi=[]; const w=document.createTreeWalker(s,NodeFilter.SHOW_TEXT);
    while(w.nextNode()){const n=w.currentNode; if(!n.textContent.trim())continue; const p=n.parentElement; if(p.closest('aside'))continue;
      const g=document.createRange(); g.selectNodeContents(n); const rc=[...g.getClientRects()].filter(r=>r.width>0&&r.height>0); if(!rc.length)continue;
      const cs=getComputedStyle(p); const fs=parseFloat(cs.fontSize);
      const blok=p.closest('li,figcaption,h1,h2,h3,.cp,.uvod,.uzn,.brj,.opis,.pod,.ozn,.st')||p;
      for(const r of rc) tekstovi.push({t:n.textContent.trim().slice(0,40),r,blok,fs,pod:!!p.closest('.pod')});
      if(fs<20) nalazi.push({v:'sitan tekst',d:fs+'px: '+n.textContent.trim().slice(0,40)});
    }
    for(const x of tekstovi){const r=x.r; if(r.left<40||r.right>1880||r.top<24||r.bottom>1062) nalazi.push({v:'tekst van okvira',d:x.t+' '+R(r)});
      if(!x.pod&&r.bottom>1006) nalazi.push({v:'tekst u podnozju',d:x.t+' '+R(r)});}
    for(let i=0;i<tekstovi.length;i++)for(let j=i+1;j<tekstovi.length;j++){const a=tekstovi[i],b=tekstovi[j]; if(a.blok===b.blok||a.blok.contains(b.blok)||b.blok.contains(a.blok))continue;
      const ua=a.fs*.2, ub=b.fs*.2, dx=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left), dy=Math.min(a.r.bottom-ua,b.r.bottom-ub)-Math.max(a.r.top+ua,b.r.top+ub);
      if(dx>2&&dy>2) nalazi.push({v:'tekst preko teksta',d:a.t+' / '+b.t});}
    const slike=[...s.querySelectorAll('figure img')];
    for(const im of slike){ if(!im.complete||!im.naturalWidth){nalazi.push({v:'slika nije ucitana',d:im.getAttribute('src')});continue;}
      const r=im.getBoundingClientRect(); const dd=Math.abs((r.width/r.height)/(im.naturalWidth/im.naturalHeight)-1);
      if(dd>.03&&!im.closest('.mej')) nalazi.push({v:'izoblicena slika',d:im.getAttribute('src')+' '+dd.toFixed(3)});
      if(r.left<-1||r.right>1921) nalazi.push({v:'slika van slajda',d:im.getAttribute('src')+' '+R(r)});
      if(r.bottom>1081&&!s.matches('.red,.racunar-sirok')&&!im.closest('.mej')) nalazi.push({v:'slika odsecena dole',d:im.getAttribute('src')+' '+R(r)});
      for(const x of tekstovi){ if(x.pod||x.blok.closest('.prt')) continue; if(im.closest('figure')?.contains(x.blok)) continue;
        const dx=Math.min(r.right,x.r.right)-Math.max(r.left,x.r.left), dy=Math.min(r.bottom,x.r.bottom)-Math.max(r.top,x.r.top);
        if(dx>3&&dy>3) nalazi.push({v:'tekst preko slike',d:x.t+' / '+im.getAttribute('src')}); }
    }
    for(let i=0;i<slike.length;i++)for(let j=i+1;j<slike.length;j++){ if(s.matches('.kaskada,.scena,.naslovna,.racunar-dva,.podela')) continue; const a=slike[i].getBoundingClientRect(),b=slike[j].getBoundingClientRect();
      const dx=Math.min(a.right,b.right)-Math.max(a.left,b.left), dy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top); if(dx>3&&dy>3) nalazi.push({v:'slika preko slike',d:slike[i].getAttribute('src')+' / '+slike[j].getAttribute('src')}); }
    const uniq={}; for(const n of nalazi) uniq[n.v+n.d]=n;
    return {tekst:s.innerText.replace(/\\s+/g,' '), slike:slike.map(i=>i.getAttribute('src')), nalazi:Object.values(uniq)};
  })()`;
  const izv = {};
  for (const i of ids) { await pokazi(i); await sleep(15); izv[i] = await ev(MERI); }
  writeFileSync(izlaz, JSON.stringify(izv));
  console.log('izmereno', ids.length);
}
ws.close(); ch.kill();
