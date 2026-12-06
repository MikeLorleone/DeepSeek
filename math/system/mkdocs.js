// 把 docs/*.md 预渲染成可直接双击打开的 docs/*.html
// 用法：node system/mkdocs.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
const DOCS = path.join(ROOT, 'docs');

const files = [
  { md: 'roadmap.md',    html: 'roadmap.html',    page: 'docs', title: '32 周路线图',        lede: '为什么按这个顺序学、每一阶段的目标、书目，以及第 8/16/24/32 周的自检清单。' },
  { md: 'cheatsheet.md', html: 'cheatsheet.html', page: 'cheatsheet', title: '一页纸数学速查表', lede: '做题卡住时翻它。导数、积分、泰勒、矩阵、概率、变换对，每条都写了“什么时候用”。' },
  { md: 'log.md',        html: 'log.html',        page: 'log',        title: '学习日志与错题本',   lede: '每周三行，好过每周三十行然后放弃。记录“啊哈”、没懂的点和错题的错因。' },
  { md: 'glossary.md',   html: 'glossary.html',   page: 'glossary',   title: '记号与术语表',       lede: '数学的门槛常常不是思想，而是符号。卡住时先来这里查符号，再回去读。' }
];

function loadLib(name) {
  const src = fs.readFileSync(path.join(__dirname, name), 'utf8');
  const sb = { console };
  sb.window = sb;
  vm.createContext(sb);
  vm.runInContext(src, sb);
  return sb;
}

const mj = loadLib('mj.js');
const md = loadLib('md.js');

function esc(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const extraCss = `
  #doc-reader h2{ margin-top:2.6rem; font-size:1.28rem; }
  #doc-reader h3{ margin-top:2rem; font-size:1.02rem; color:var(--indigo); }
  #doc-reader h1{ margin-top:.2rem; }
  #doc-reader table{ font-size:.8rem; }
  #doc-reader th, #doc-reader td{ padding:.42rem .55rem; }
  #doc-reader td{ vertical-align:top; }
  #doc-reader pre{ font-size:.76rem; }
  #doc-reader li{ margin:.2rem 0; }
  #doc-reader .eq{ overflow-x:auto; }
  .md-toc{ font-family:var(--sans); font-size:.78rem; border:1px solid var(--line); background:var(--paper-2);
           border-radius:3px; padding:.85rem 1.05rem; margin:1.5rem 0; }
  .md-toc .t{ font-size:.66rem; letter-spacing:.15em; text-transform:uppercase; color:var(--muted); margin-bottom:.45rem; }
  .md-toc a{ display:block; border:0; color:var(--ink-2); padding:.1rem 0; }
  .md-toc a.lv3{ padding-left:1.1rem; color:var(--muted); font-size:.74rem; }
  .md-toc a:hover{ color:var(--indigo); }
  .doc-tabs{ display:flex; gap:.5rem; margin:1.2rem 0 0; font-family:var(--sans); font-size:.78rem; flex-wrap:wrap; }
  .doc-tabs a{ border:1px solid var(--line); border-radius:3px; padding:.35rem .75rem; background:var(--paper-2);
               color:var(--ink-2); text-decoration:none; }
  .doc-tabs a:hover{ border-color:var(--gold); color:var(--ink); }
  .doc-tabs a.on{ background:var(--gold-soft); border-color:#e0c98f; color:var(--gold); font-weight:600; }
`;

files.forEach(function (f) {
  const mdPath = path.join(DOCS, f.md);
  if (!fs.existsSync(mdPath)) { console.error('缺少 ' + mdPath); return; }
  const text = fs.readFileSync(mdPath, 'utf8');
  let body;
  try {
    body = md.MD.render(text);
  } catch (e) {
    console.error(f.md + ' 渲染失败：' + e.message);
    return;
  }

  /* 生成目录（从 h2/h3 抽取）；Markdown 的 h1 与页面标题重复，降级为 h2 起点 */
  body = body.replace(/<h([1-5]) id="([^"]+)">([\s\S]*?)<\/h\1>/g, function (m, lv, id, txt) {
    const n = Math.min(6, +lv + 1);
    return '<h' + n + ' id="' + id + '">' + txt + '</h' + n + '>';
  });
  const heads = [];
  body.replace(/<h([23]) id="([^"]+)">([\s\S]*?)<\/h\1>/g, function (m, lv, id, txt) {
    heads.push({ lv: +lv, id: id, txt: txt.replace(/<[^>]+>/g, '') });
    return m;
  });
  let toc = '';
  if (heads.length > 2) {
    toc = '<div class="md-toc"><div class="t">本页目录</div>' +
      heads.map(h => '<a class="' + (h.lv === 3 ? 'lv3' : '') + '" href="#' + h.id + '">' + esc(h.txt) + '</a>').join('') +
      '</div>';
  }

  const other = files.find(x => x.html !== f.html);
  const tabs = files.map(x =>
    '<a class="' + (x.md === f.md ? 'on' : '') + '" href="' + x.html + '">' + esc(x.title) + '</a>'
  ).join('\n  ');
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(f.title)} · 数学工坊</title>
<link rel="stylesheet" href="../system/theme.css">
<style>${extraCss}</style>
</head>
<body>
<main id="doc" data-page="${f.page}" data-root="../">

<p class="kicker">全局 · 路线与备忘</p>
<h1>${esc(f.title)}</h1>
<p class="lede">${esc(f.lede)}</p>

<div class="doc-tabs">
  ${tabs}
</div>

${toc}
<div id="doc-reader">
${body}
</div>

</main>
<script src="../system/course.js"></script>
<script src="../system/mj.js"></script>
<script src="../system/plot.js"></script>
<script src="../system/shell.js"></script>
</body>
</html>
`;
  fs.writeFileSync(path.join(DOCS, f.html), html, 'utf8');
  const cn = (html.match(/[\u4e00-\u9fa5]/g) || []).length;
  console.log('生成 docs/' + f.html + '  ' + html.length + ' 字节 ≈ ' + cn + ' 汉字，目录 ' + heads.length + ' 条');
});
