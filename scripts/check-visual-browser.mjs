import { spawn } from 'node:child_process';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const out = path.join(root, '.test-output/visual-preview');
const profile = path.join(out, `browser-check-${Date.now()}`);
await mkdir(profile, { recursive: true });
const edge = process.env.VISUAL_PREVIEW_BROWSER || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const processHandle = spawn(edge, ['--headless', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
let socket, nextId = 0;
const pending = new Map();
function command(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = ++nextId;
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`Browser command timed out: ${method}`)); }, 10000);
    pending.set(id, { resolve: value => { clearTimeout(timer); resolve(value); }, reject: e => { clearTimeout(timer); reject(e); } });
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const r = await command('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + ': ' + r.result.description);
  return r.result.value;
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const reports = [];
try {
  let port;
  for (let i = 0; i < 60; i++) { try { port = Number((await readFile(path.join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0]); if (port) break; } catch {} await sleep(100); }
  if (!port) throw new Error('Preview browser did not start');
  const tabs = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = tabs.find(t => t.type === 'page');
  socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  socket.addEventListener('message', event => { const m = JSON.parse(event.data); const p = pending.get(m.id); if (!p) return; pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); });
  await command('Page.enable');
  for (const [width, view, name] of [[1040, '', 'desktop'], [390, '', 'mobile'], [390, 'items', 'mobile-items'], [320, 'analysis', 'small-analysis']]) {
    await command('Emulation.setDeviceMetricsOverride', { width, height: 1100, deviceScaleFactor: 1, mobile: width < 600 });
    await command('Page.navigate', { url: pathToFileURL(path.join(out, 'index.html')).href + `?view=${view}` });
    for (let i = 0; i < 50 && !await evaluate('window.__visualPreviewOnly === true'); i++) await sleep(100);
    const sizes = await evaluate('({viewport:innerWidth,scroll:document.documentElement.scrollWidth,ready:window.__visualPreviewOnly===true})');
    if (!sizes.ready || sizes.viewport !== width || sizes.scroll > width + 1) throw new Error('Visual layout overflow: ' + JSON.stringify(sizes));
    const screenshot = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    await writeFile(path.join(out, `${name}.png`), Buffer.from(screenshot.data, 'base64'));
    reports.push({ name, ...sizes });
  }
  // 操作真实面板代码，使用固定宿主数据；验证编辑及保存闭环。
  await evaluate(`[...document.querySelectorAll('button')].find(b=>b.textContent==='编辑详情').click();
    document.querySelector('details').open=true;
    const field=document.querySelector('textarea[aria-label="种族"]');field.value='人类（已核对）';field.dispatchEvent(new Event('input',{bubbles:true}));
    [...document.querySelectorAll('button')].find(b=>b.textContent==='保存外观详情').click();`);
  await sleep(100);
  const saved = await evaluate(`(globalThis.SeseLedgerAPI?.visual?.read().archive || globalThis.__visualFixture.features['visual.archive']).records['character:沈砚'].fields.overview['种族'].value`);
  if (saved !== '人类（已核对）') throw new Error('Browser save flow failed');
  const ledgerMode = await evaluate('!!globalThis.SeseLedgerAPI?.visual');
  if (ledgerMode && await evaluate('globalThis.__visualFixture.writes.length') !== 0) throw new Error('Paired UI unexpectedly wrote standalone journal');
  await writeFile(path.join(out, 'browser-report.json'), JSON.stringify({ isolated: true, realTavern: false, ledgerMode, layouts: reports, editSave: true }, null, 2) + '\n');
  console.log(JSON.stringify({ ledgerMode, layouts: reports, editSave: true }));
} finally {
  if (socket?.readyState === WebSocket.OPEN) { try { await command('Browser.close'); } catch {} socket.close(); }
  processHandle.kill();
}
