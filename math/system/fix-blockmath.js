// system/fix-blockmath.js — 把 <p>$$...$$</p> 改写成 <script type="text/x-tex">
// 用法：node system/fix-blockmath.js            （处理全部 html）
//       node system/fix-blockmath.js units/u03.html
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

const targets = process.argv[2] ? [path.resolve(process.argv[2])] : walk(ROOT, []);
let total = 0;

for (const f of targets) {
  let html = fs.readFileSync(f, 'utf8');
  const before = html;
  let n = 0;

  /* 1. <p>$$...$$</p> / <p>$$...$$（无闭合 p） */
  html = html.replace(/<p>\s*\$\$([\s\S]*?)\$\$\s*<\/p>/g, function (m, body) {
    n++;
    return '<script type="text/x-tex" data-display="1">' + body.trim() + '</script>';
  });
  html = html.replace(/<p>\s*\$\$([\s\S]*?)\$\$\s*(?=<p|<h\d|<div|<ul|<ol|<table|<script|<\/main>)/g, function (m, body) {
    n++;
    return '<script type="text/x-tex" data-display="1">' + body.trim() + '</script>';
  });

  /* 2. <p>\n\[ ... \]\n</p> */
  html = html.replace(/<p>\s*\\\[([\s\S]*?)\\\]\s*<\/p>/g, function (m, body) {
    n++;
    return '<script type="text/x-tex" data-display="1">' + body.trim() + '</script>';
  });

  /* 3. 残留的裸 $$...$$（不在 p 内、也不在 script 内）——只处理独占一行的 */
  if (n === 0 && /\$\$/.test(html)) {
    html = html.replace(/^[ \t]*\$\$([\s\S]*?)\$\$[ \t]*$/gm, function (m, body) {
      n++;
      return '<script type="text/x-tex" data-display="1">' + body.trim() + '</script>';
    });
  }

  if (html !== before) {
    fs.writeFileSync(f, html, 'utf8');
    total += n;
    console.log('fixed ' + n + '  ' + path.relative(ROOT, f));
  }
}
console.log('共替换 ' + total + ' 处块级公式');
