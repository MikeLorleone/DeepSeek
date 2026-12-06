// system/escape-math.js — 转义公式里的 < 与 >（它们会被浏览器当成 HTML 标签，拆散文本节点）
// 用法：node system/escape-math.js [文件]
'use strict';
const fs = require('fs');
const path = require('path');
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

function fixMathSegments(src) {
  /* 只在 $...$ 与 $$...$$ 内部替换 < >，同时跳过 script/style 区域 */
  let out = '';
  let i = 0;
  const n = src.length;
  while (i < n) {
    if (src.startsWith('<script', i)) {
      const j = src.indexOf('</script>', i);
      if (j < 0) { out += src.slice(i); break; }
      out += src.slice(i, j + 9);
      i = j + 9;
      continue;
    }
    if (src.startsWith('<style', i)) {
      const j = src.indexOf('</style>', i);
      if (j < 0) { out += src.slice(i); break; }
      out += src.slice(i, j + 8);
      i = j + 8;
      continue;
    }
    if (src[i] === '$') {
      const display = src[i + 1] === '$';
      const open = display ? 2 : 1;
      let j = i + open;
      while (j < n) {
        if (src[j] === '\\') { j += 2; continue; }
        if (display) {
          if (src[j] === '$' && src[j + 1] === '$') break;
        } else if (src[j] === '$') {
          /* 不是 $$ 的第二个 $ */
          break;
        }
        j++;
      }
      if (j >= n) { out += src.slice(i); break; }
      const close = display ? 2 : 1;
      const body = src.slice(i + open, j)
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      out += (display ? '$$' : '$') + body + (display ? '$$' : '$');
      i = j + close;
      continue;
    }
    out += src[i];
    i++;
  }
  return out;
}

const files = process.argv[2] ? [path.resolve(process.argv[2])] : walk(ROOT, []);
let total = 0;
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  const fixed = fixMathSegments(src);
  if (fixed !== src) {
    const diff = (fixed.match(/&lt;|&gt;/g) || []).length - (src.match(/&lt;|&gt;/g) || []).length;
    total += diff;
    fs.writeFileSync(f, fixed, 'utf8');
    console.log('escaped ' + diff + '  ' + path.relative(ROOT, f));
  }
}
console.log('共转义 ' + total + ' 处');
