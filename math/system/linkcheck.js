// system/linkcheck.js — 检查所有页面内部链接是否指向存在的文件
'use strict';
const fs = require('fs');
const path = require('path');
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

const pages = walk(ROOT, []);
const broken = [];
let total = 0;

for (const page of pages) {
  const html = fs.readFileSync(page, 'utf8');
  const re = /href="([^"]+)"/g;
  let m;
  while ((m = re.exec(html))) {
    const href = m[1];
    total++;
    if (/^(https?:|mailto:|#|javascript:)/.test(href)) continue;
    const [filePart] = href.split('#');
    if (!filePart) continue;
    const target = path.resolve(path.dirname(page), decodeURIComponent(filePart));
    if (!fs.existsSync(target)) {
      broken.push({ page: path.relative(ROOT, page), href, target: path.relative(ROOT, target) });
    }
  }
}

console.log('检查链接 ' + total + ' 条，缺失目标 ' + broken.length + ' 条\n');
for (const b of broken) console.log('  ' + b.page + '  ->  ' + b.href + '   (解析为 ' + b.target + ')');
process.exit(broken.length ? 1 : 0);
