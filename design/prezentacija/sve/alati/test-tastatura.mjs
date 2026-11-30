// Proverava listanje: tasteri, adresa sa brojem slajda, Home i End.
import { spawn } from 'node:child_process'; import { mkdtempSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join, resolve } from 'node:path';
const port = 9700 + Math.floor(Math.random() * 90);
const ch = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'p-'))}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let u;
for (let i = 0; i < 100 && !u; i++) { try { u = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page')?.webSocketDebuggerUrl } catch {} if (!u) await sleep(100); }
const ws = new WebSocket(u); await new Promise(r => ws.addEventListener('open', r)); let id = 0; const w = new Map();
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && w.has(m.id)) { w.get(m.id)(m.result || m); w.delete(m.id) } });
const cmd = (method, params = {}) => new Promise(r => { const i = ++id; w.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) });
const stanje = async () => (await cmd('Runtime.evaluate', { expression: `document.querySelector('#scena>section.akt').id+' '+location.hash+' '+document.getElementById('broj').textContent`, returnByValue: true })).result.value;
const taster = async (key, code) => { await cmd('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: { ArrowRight: 39, ArrowLeft: 37, Home: 36, End: 35, ' ': 32 }[key] }); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key, code }); await sleep(40); };
await cmd('Page.enable'); await cmd('Runtime.enable'); await cmd('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await cmd('Page.navigate', { url: 'file://' + resolve(process.argv[2]) + '#12' }); await sleep(1200);
console.log('adresa #12 ->', await stanje());
await taster('ArrowRight', 'ArrowRight'); console.log('desno ->', await stanje());
await taster('ArrowLeft', 'ArrowLeft'); console.log('levo ->', await stanje());
await taster(' ', 'Space'); console.log('razmak ->', await stanje());
await taster('Home', 'Home'); console.log('Home ->', await stanje());
for (let i = 0; i < 3; i++) await taster('ArrowRight', 'ArrowRight'); console.log('3x desno ->', await stanje());
await taster('End', 'End'); console.log('End ->', await stanje());
console.log('sakrivene beleske:', (await cmd('Runtime.evaluate', { expression: `[...document.querySelectorAll('aside.bel')].filter(a=>getComputedStyle(a).display!=='none').length+' vidljivih, '+document.querySelectorAll('aside.bel').length+' ukupno'`, returnByValue: true })).result.value);
ws.close(); ch.kill();
