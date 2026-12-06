// system/unlock.js — 对已经存在的单元页，去掉导航里的 soon 标记
// 用法：node system/unlock.js
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const coursePath = path.join(ROOT, 'system', 'course.js');
let src = fs.readFileSync(coursePath, 'utf8');
let changed = 0;

const units = fs.readdirSync(path.join(ROOT, 'units'))
  .filter(f => /^u\d+\.html$/.test(f))
  .map(f => f.replace('.html', ''));

for (const id of units) {
  const re = new RegExp("(\\{ id: '" + id + "'[^}]*?tag: '\\d+')\\s*,\\s*soon:\\s*true", 'g');
  const before = src;
  src = src.replace(re, '$1');
  if (src !== before) { changed++; console.log('unlocked ' + id); }
}
fs.writeFileSync(coursePath, src, 'utf8');
console.log('共解锁 ' + changed + ' 个单元');
