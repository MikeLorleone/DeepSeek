// system/smoke.js — 全站浏览器冒烟测试：逐页检查 JS 错误、公式是否渲染、图是否生成
// 用法：node system/smoke.js
'use strict';
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const PORT = 9334;
const ROOT = path.resolve(__dirname, '..');

const pages = [];
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (/^_/.test(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) pages.push(p);
  }
}
walk(ROOT);
pages.sort();

function get(pathname) {
  return new Promise((resolve, reject) => {
    http.get({ host: '127.0.0.1', port: PORT, path: pathname }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve(d));
    }).on('error', reject);
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const child = spawn(EDGE, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--remote-debugging-port=' + PORT,
    '--user-data-dir=F:\\Deepseek\\math\\labs\\_edgeprofile_smoke',
    '--window-size=1400,1200', 'about:blank'
  ], { stdio: 'ignore' });

  let target = null;
  for (let i = 0; i < 60; i++) {
    await sleep(250);
    try { target = JSON.parse(await get('/json/list')).find(t => t.type === 'page'); } catch (e) {}
    if (target) break;
  }
  if (!target) { console.log('NO TARGET'); child.kill(); process.exit(1); }

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  let id = 0;
  const pending = new Map();
  let errors = [];
  ws.addEventListener('message', ev => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    if (msg.method === 'Runtime.exceptionThrown') {
      const d = msg.params.exceptionDetails;
      errors.push((d.exception && d.exception.description) || d.text);
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      errors.push(msg.params.args.map(a => a.value !== undefined ? a.value : a.description).join(' '));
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

  let bad = 0;
  for (const p of pages) {
    errors = [];
    const url = 'file:///' + p.split(path.sep).join('/');
    await send('Page.navigate', { url });
    await sleep(1400);
    const r = await send('Runtime.evaluate', {
      expression: `(function(){
        var m = document.querySelectorAll('math').length;
        var svg = document.querySelectorAll('svg').length;
        var badMath = document.body.innerText.indexOf('⚠ TeX') >= 0;
        /* 只看“不在 math 里面”的文本节点里是否还有成对的 $ 公式 */
        var raw = false;
        var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
        while (w.nextNode()) {
          var n = w.currentNode, p = n.parentNode;
          if (!p) continue;
          var t = p.nodeName.toLowerCase();
          if (t === 'script' || t === 'style' || t === 'code' || t === 'pre' || t === 'math' || t === 'mo') continue;
          if (/\\$[^$]{2,60}\\$/.test(n.nodeValue)) { raw = true; break; }
        }
        var plots = document.querySelectorAll('script.plot').length;
        var nav = document.querySelectorAll('.sidebar a.item').length;
        var toc = document.querySelectorAll('.page-toc a').length;
        var h = document.body.scrollHeight;
        return JSON.stringify({math:m, svg:svg, badMath:badMath, raw:raw, plotsLeft:plots, nav:nav, toc:toc, h:h});
      })()`,
      returnByValue: true
    });
    const info = JSON.parse(r.result.result.value);
    const rel = path.relative(ROOT, p);
    const issues = [];
    if (errors.length) issues.push('JS: ' + errors.slice(0, 2).join(' | '));
    if (info.badMath) issues.push('有公式渲染失败');
    if (info.raw) issues.push('页面上出现未渲染的 $...$');
    if (info.plotsLeft) issues.push('有 ' + info.plotsLeft + ' 个图未渲染');
    if (info.nav === 0) issues.push('导航为空');
    if (info.h < 400) issues.push('页面高度异常 ' + info.h);
    if (issues.length) bad++;
    console.log((issues.length ? 'FAIL ' : 'ok   ') + rel +
      '  math=' + info.math + ' svg=' + info.svg + ' toc=' + info.toc + ' h=' + info.h);
    issues.forEach(s => console.log('      ' + s));
    errors = [];
  }
  console.log('\n汇总：' + (pages.length - bad) + '/' + pages.length + ' 页面通过');
  ws.close();
  child.kill();
  process.exit(bad ? 1 : 0);
})();
