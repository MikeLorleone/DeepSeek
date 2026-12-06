/* ==========================================================================
   check-page.js — 单元页自检
   用法：node system/check-page.js units/u01.html
        const { checkFile } = require('./check-page.js'); checkFile('units/u01.html')
   检查：标签配对、脚本顺序、data-page、$ 成对、TeX 能否渲染、图 JSON 合法、
        外部资源引用、可疑宏、内容要素覆盖度。
   ========================================================================== */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function checkFile(file, options) {
const opts = options || {};
const abs = path.resolve(file);
if (!fs.existsSync(abs)) return { ok: false, problems: ['文件不存在: ' + abs], warns: [], okList: [], text: '' };
const html = fs.readFileSync(abs, 'utf8');
const problems = [];
const warns = [];
const ok = [];

/* ---------- 载入引擎 ---------- */
const engines = {};
function loadEngine(name) {
  if (engines[name]) return engines[name];
  const src = fs.readFileSync(path.join(__dirname, name), 'utf8');
  const sb = { console: { warn() {}, log() {}, error() {} } };
  sb.window = sb;
  vm.createContext(sb);
  try { vm.runInContext(src, sb); } catch (e) { problems.push('无法加载 ' + name + '：' + e.message); }
  engines[name] = sb;
  return sb;
}
const mjSB = loadEngine('mj.js');
const plotSB = loadEngine('plot.js');

/* ---------- 结构 ---------- */
['<main', '</main>', '</html>', '</body>', 'theme.css', 'course.js', 'mj.js', 'plot.js', 'shell.js']
  .forEach(n => { if (html.indexOf(n) < 0) problems.push('缺少必需内容：' + n); });

const pageMatch = html.match(/data-page="([^"]*)"/);
if (!pageMatch) problems.push('缺少 data-page 属性');
else ok.push('data-page=' + pageMatch[1]);

const order = ['mj.js', 'plot.js', 'shell.js'].map(s => html.indexOf(s));
if (order[0] < 0 || order[1] < 0 || order[2] < 0) { /* 已报 */ }
else {
  if (order[0] > order[1] || order[1] > order[2]) problems.push('脚本顺序必须为 mj.js → plot.js → shell.js');
  const tail = html.slice(order[2]);
  if (tail.indexOf('</body>') >= 0 && /<main|<\/main>/.test(tail)) problems.push('shell.js 之后不应再有正文');
}

['main', 'div', 'section', 'details', 'script', 'table', 'ol', 'ul', 'p', 'span', 'a'].forEach(tag => {
  const open = (html.match(new RegExp('<' + tag + '(?=[\\s>])', 'g')) || []).length;
  const close = (html.match(new RegExp('</' + tag + '>', 'g')) || []).length;
  if (open !== close) problems.push('<' + tag + '> 开闭不配对：开 ' + open + '，闭 ' + close);
});

[['<script[^>]+src="https?:', '外部脚本'], ['<link[^>]+href="https?:', '外部样式'],
 ['<img[^>]+src="https?:', '外部图片'], ['@import', '@import']].forEach(([re, name]) => {
  if (new RegExp(re).test(html)) problems.push('检测到外部资源引用（离线不可用）：' + name);
});
if (/\uFFFD/.test(html)) problems.push('文件含替换字符 U+FFFD，编码可能损坏');

/* ---------- 提取公式 ---------- */
function stripNoise(h) {
  return h.replace(/<script[\s\S]*?<\/script>/gi, '')
          .replace(/<style[\s\S]*?<\/style>/gi, '')
          .replace(/<code[\s\S]*?<\/code>/gi, '')
          .replace(/<pre[\s\S]*?<\/pre>/gi, '')
          .replace(/<!--[\s\S]*?-->/g, '');
}
const bodyNoNoise = stripNoise(html);

/* $ 成对性（正文中，排除 $$） */
const dollars = (bodyNoNoise.replace(/\$\$[\s\S]*?\$\$/g, '').match(/\$/g) || []).length;
if (dollars % 2 !== 0) problems.push('正文中单 $ 数量为奇数（' + dollars + '），可能有未闭合的行内公式');
else ok.push('行内 $ 成对');

function collectTex(h) {
  const out = [];
  let m;
  const reScript = /<script[^>]*type="text\/x-tex"[^>]*>([\s\S]*?)<\/script>/g;
  while ((m = reScript.exec(h))) out.push({ tex: m[1].trim(), display: true, via: 'tex-script' });
  const noScripts = h.replace(/<script[\s\S]*?<\/script>/gi, '');
  const reDisp = /\$\$([\s\S]*?)\$\$/g;
  while ((m = reDisp.exec(noScripts))) out.push({ tex: m[1].trim(), display: true, via: '$$' });
  const rest = noScripts.replace(/\$\$[\s\S]*?\$\$/g, '');
  const reInline = /\$([^$\n]+?)\$/g;
  while ((m = reInline.exec(rest))) out.push({ tex: m[1].trim(), display: false, via: '$' });
  return out;
}
const texs = collectTex(html);
let texErr = 0;
texs.forEach(t => {
  if (!t.tex) return;
  const out = mjSB.MJ.tex(t.tex, { display: t.display });
  if (out.indexOf('⚠') >= 0) { texErr++; problems.push('公式渲染失败：' + t.tex.slice(0, 100)); }
});
ok.push('公式 ' + texs.length + ' 条，失败 ' + texErr + ' 条');

/* 疑似在正文中裸露的 LaTeX 命令（不在 $ 内） */
const bare = [];
const noMath = bodyNoNoise.replace(/\$\$[\s\S]*?\$\$/g, '').replace(/\$[^$\n]+?\$/g, '')
  .replace(/<[^>]+>/g, ' ');
const bareRe = /\\([a-zA-Z]{2,})/g;
let bm;
while ((bm = bareRe.exec(noMath))) {
  if (['begin', 'end'].indexOf(bm[1]) < 0) bare.push('\\' + bm[1]);
}
if (bare.length) warns.push('正文中可能裸露的 LaTeX 命令（应在 $...$ 内）：' + [...new Set(bare)].slice(0, 12).join(' '));

/* 常见笔误：公式里出现两个连续反斜杠（除非是换行 \\） */
if (/[^\\]\\\\[a-zA-Z]/.test(bodyNoNoise)) {
  const bad = bodyNoNoise.match(/.{0,24}\\\\[a-zA-Z].{0,12}/g) || [];
  problems.push('疑似把 \\ 写成了 \\\\：' + bad.slice(0, 3).join(' | '));
}

/* ---------- 图 ---------- */
const rePlot = /<script[^>]*class="plot"[^>]*>([\s\S]*?)<\/script>/g;
let pm, plotCount = 0;
while ((pm = rePlot.exec(html))) {
  plotCount++;
  try {
    const spec = JSON.parse(pm[1]);
    const bad = [];
    (spec.series || []).forEach((s, i) => {
      const check = (expr, tag) => {
        const f = plotSB.PLOT.compile(expr);
        const v = f(0.5, 0.5, 0.5, 0.5, 0.5, 0.5);
        if (typeof v !== 'number') bad.push('series[' + i + '].' + tag + ' 不可计算: ' + expr);
      };
      if (s.fn) check(s.fn, 'fn');
      if (s.param) { check(s.param[0], 'param-x'); check(s.param[1], 'param-y'); }
    });
    if (bad.length) problems.push.apply(problems, bad);
    else ok.push('图 #' + plotCount + ' JSON 合法（' + (spec.series || []).length + ' 个系列）');
  } catch (e) { problems.push('图 #' + plotCount + ' JSON 解析失败：' + e.message); }
}

/* ---------- 内容要素 ---------- */
const cn = (html.match(/[\u4e00-\u9fa5]/g) || []).length;
const quizCount = (html.match(/class="quiz"/g) || []).length;
const exerCount = (html.match(/class="exer"/g) || []).length;
const exerItems = (html.match(/<li><span class="lvl/g) || []).length;
const theory = (html.match(/class="theorem"/g) || []).length;
const appCount = (html.match(/class="block app"/g) || []).length;
const beauty = (html.match(/class="block beauty"/g) || []).length;
const idea = (html.match(/class="block idea"/g) || []).length;
const details = (html.match(/<details/g) || []).length;

const baseName = path.basename(abs).toLowerCase();
const isLanding = baseName === 'index.html' ||
  /^(roadmap|cheatsheet|docs|log|glossary)\.html$/.test(baseName);
if (!isLanding) {
  if (quizCount < 2) warns.push('自测题少于 2 道');
  if (exerItems < 4) warns.push('习题少于 4 题');
  if (plotCount < 1) warns.push('没有图');
  if (appCount < 1) warns.push('没有工程应用块 .block.app');
  if (beauty < 1) warns.push('没有美感块 .block.beauty');
  if (theory < 1) warns.push('没有定理/定义框');
  if (cn < 6000) warns.push('正文较短（约 ' + cn + ' 汉字），单元目标为 12000+');
  if (details < exerItems) warns.push('部分习题没有解答折叠');
}

/* ---------- 输出 ---------- */
const report = {
  file: abs,
  htmlLength: html.length,
  cn: cn,
  texCount: texs.length,
  plotCount: plotCount,
  quizCount: quizCount,
  exerItems: exerItems,
  theory: theory,
  beauty: beauty,
  appCount: appCount,
  problems: problems,
  warns: warns,
  okList: ok
};
const text = [
  '文件：' + abs,
  '体量：' + html.length + ' 字节 ≈ ' + cn + ' 汉字 | 公式 ' + texs.length +
    ' | 图 ' + plotCount + ' | 自测 ' + quizCount + ' | 习题 ' + exerItems +
    ' | 定理 ' + theory + ' | 美感 ' + beauty + ' | 应用 ' + appCount,
  '',
  ...ok.map(s => '  OK  ' + s),
  ...warns.map(s => '  !   ' + s),
  ...problems.map(s => '  X   ' + s),
  '',
  problems.length ? '结果：' + problems.length + ' 个问题'
                  : '结果：通过' + (warns.length ? '（' + warns.length + ' 个提醒）' : '')
].join('\n');
report.text = text;
return report;
}

module.exports = { checkFile: checkFile };

/* ---------- CLI ---------- */
if (require.main === module) {
  const file = process.argv[2];
  if (!file) { console.error('用法: node system/check-page.js <html文件>'); process.exit(2); }
  const r = checkFile(file);
  console.log(r.text);
  process.exit(r.problems.length ? 1 : 0);
}
