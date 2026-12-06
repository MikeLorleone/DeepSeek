// system/cdp.js — 用 Edge DevTools 协议做页面交互验收
// 用法：node system/cdp.js <fileUrl> [evalScript]
// 输出：控制台错误、页面文本摘要、可选截图路径（由脚本内决定）
'use strict';
const { spawn } = require('child_process');
const http = require('http');

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9333;
const url = process.argv[2];
let evalScript = process.argv[3] || '';
if (evalScript.startsWith('@')) {
  evalScript = require('fs').readFileSync(evalScript.slice(1), 'utf8');
}
const shotPath = process.argv[4] || '';
const WIN_W = parseInt(process.env.CDP_W || '1400', 10);
const WIN_H = parseInt(process.env.CDP_H || '1800', 10);

function get(path) {
  return new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port: PORT, path: path }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve(d));
    }).on('error', reject);
  });
}
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

(async () => {
  const child = spawn(EDGE, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--remote-debugging-port=' + PORT,
    '--user-data-dir=F:\\Deepseek\\math\\labs\\_edgeprofile_cdp',
    '--window-size=' + WIN_W + ',' + WIN_H,
    'about:blank'
  ], { stdio: 'ignore' });

  let target = null;
  for (let i = 0; i < 60; i++) {
    await sleep(250);
    try {
      const list = JSON.parse(await get('/json/list'));
      const page = list.find(t => t.type === 'page');
      if (page) { target = page; break; }
    } catch (e) {}
  }
  if (!target) { console.log('NO TARGET'); child.kill(); process.exit(1); }

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  const logs = [];
  ws.addEventListener('message', ev => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    if (msg.method === 'Runtime.consoleAPICalled') {
      logs.push('[' + msg.params.type + '] ' + msg.params.args.map(a => a.value !== undefined ? a.value : a.description).join(' '));
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      logs.push('[EXCEPTION] ' + (msg.params.exceptionDetails.exception && msg.params.exceptionDetails.exception.description || msg.params.exceptionDetails.text));
    }
  });
  const send = (method, params) => new Promise(res => {
    const myId = ++id;
    pending.set(myId, res);
    ws.send(JSON.stringify({ id: myId, method, params: params || {} }));
  });

  await new Promise(r => ws.addEventListener('open', r));
  await send('Runtime.enable');
  await send('Page.enable');
  if (WIN_W < 700) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: WIN_W, height: WIN_H, deviceScaleFactor: 1, mobile: true
    });
  }
  await send('Page.navigate', { url });
  await sleep(2500);

  if (evalScript) {
    const r = await send('Runtime.evaluate', { expression: evalScript, awaitPromise: true, returnByValue: true });
    if (r.result && r.result.result) {
      console.log('EVAL:', typeof r.result.result.value === 'string' ? r.result.result.value : JSON.stringify(r.result.result.value));
    }
    if (r.result && r.result.exceptionDetails) console.log('EVAL-ERR:', JSON.stringify(r.result.exceptionDetails.text));
    await sleep(1200);
  }

  if (shotPath) {
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
    require('fs').writeFileSync(shotPath, Buffer.from(shot.result.data, 'base64'));
    console.log('SHOT:', shotPath);
  }

  console.log('LOGS:', logs.length ? '\n  ' + logs.join('\n  ') : '(none)');
  ws.close();
  child.kill();
  process.exit(0);
})();
