// system/lint-all.js — 全站自检（不需要子进程：直接 require 检查器）
'use strict';
const fs = require('fs');
const path = require('path');
const { checkFile } = require('./check-page.js');

const ROOT = path.resolve(__dirname, '..');

function walk(d, out) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (/^_/.test(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith('.html')) out.push(p);
  }
  return out;
}

const files = walk(ROOT, []);
let bad = 0, warned = 0;
console.log('页面总数 ' + files.length + '\n');
for (const f of files) {
  const r = checkFile(f);
  const rel = path.relative(ROOT, f);
  const pass = r.problems.length === 0;
  if (!pass) bad++;
  if (r.warns.length) warned++;
  console.log((pass ? 'PASS ' : 'FAIL ') + rel);
  console.log('      ' + r.cn + ' 汉字 | 公式 ' + r.texCount + ' | 图 ' + r.plotCount +
              ' | 自测 ' + r.quizCount + ' | 习题 ' + r.exerItems +
              ' | 定理 ' + r.theory + ' | 美感 ' + r.beauty + ' | 应用 ' + r.appCount);
  r.problems.forEach(p => console.log('      X  ' + p));
  if (rel !== 'index.html') r.warns.forEach(w => console.log('      !  ' + w));
}
console.log('\n汇总：' + (files.length - bad) + '/' + files.length + ' 通过，' +
            bad + ' 个文件有问题，' + warned + ' 个文件有提醒');
process.exit(bad ? 1 : 0);
