// system/linkcheck-runtime.js — 用真实浏览器打开每个页面，收集运行时生成的链接并检查目标文件
// 用法：node system/linkcheck-runtime.js
'use strict';
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9341;
const ROOT = path.resolve(__dirname, '..');

function walk(d, out) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (/^_/.test(e.name) || e.name === 'labs') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}
const pages = walk(ROOT, []).sort();

const get = p => new Promise((res, rej) => {
  http.get({ host: '127.0.0.1', port: PORT, path: p }, r => { let d = ''; r.on('data', c => d += c); r.on('end', () => res(d)); }).on('error', rej);
});
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const child = spawn(EDGE, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--remote-debugging-port=' + PORT,
    '--user-data-dir=F:\\Deepseek\\math\\labs\\_edge_lc',
    '--window-size=1400,1000', 'about:blank'
  ], { stdio: 'ignore' });

  let target = null;
  for (let i = 0; i < 60; i++) {
    await sleep(250);
    try { target = JSON.parse(await get('/json/list')).find(t => t.type === 'page'); } catch (e) {}
    if (target) break;
  }
  if (!target) { console.log('NO TARGET'); child.kill(); process.exit(1); }

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  let id = 0; const pending = new Map();
  ws.addEventListener('message', ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  });
  const send = (method, params) => new Promise(res => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params: params || {} })); });
  await new Promise(r => ws.addEventListener('open', r));
  await send('Runtime.enable'); await send('Page.enable');

  let bad = 0, totalLinks = 0;
  for (const page of pages) {
    const url = 'file:///' + page.split(path.sep).join('/');
    await send('Page.navigate', { url });
    await sleep(1100);
    const r = await send('Runtime.evaluate', {
      expression: `JSON.stringify([].slice.call(document.querySelectorAll('a[href]')).map(function(a){return a.getAttribute('href')}))`,
      returnByValue: true
    });
    let hrefs = [];
    try { hrefs = JSON.parse(r.result.result.value); } catch (e) {}
    const missing = [];
    for (const h of hrefs) {
      totalLinks++;
      if (/^(https?:|mailto:|javascript:|#)/.test(h)) continue;
      const filePart = h.split('#')[0];
      if (!filePart) continue;
      const t = path.resolve(path.dirname(page), decodeURIComponent(filePart));
      if (!fs.existsSync(t)) missing.push(h + '  ->  ' + path.relative(ROOT, t));
    }
    const rel = path.relative(ROOT, page);
    if (missing.length) {
      bad++;
      console.log('FAIL ' + rel + '  (' + hrefs.length + ' links, ' + missing.length + ' broken)');
      [...new Set(missing)].slice(0, 6).forEach(m => console.log('       ' + m));
    } else {
      console.log('ok   ' + rel + '  (' + hrefs.length + ' links)');
    }
  }
  console.log('\n汇总：' + (pages.length - bad) + '/' + pages.length + ' 页面链接全部有效（共检查 ' + totalLinks + ' 条）');
  ws.close(); child.kill();
  process.exit(bad ? 1 : 0);
})();
