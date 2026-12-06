const fs = require('fs');
const p = 'F:/Deepseek/math/system/shell.js';
let s = fs.readFileSync(p, 'utf8');

/* 以行号定位：4 号块（学习目标）到 5 号块（标记已读）之间，整体前移到 2 号块之前 */
const lines = s.split('\n');
const idx = (pred, from) => { for (let i = from; i < lines.length; i++) if (pred(lines[i])) return i; return -1; };
const startLine = idx(l => l.includes('4. 单元末：学习目标自评'), 0);
const endLine = idx(l => l.includes('5. "标记为已读"'), startLine);
const targetLine = idx(l => l.includes('2. 公式与作图渲染'), 0);
if (startLine < 0 || endLine < 0 || targetLine < 0) { console.log('not found', startLine, endLine, targetLine); process.exit(1); }

/* 块的起点包含上一行的分隔注释 */
let s0 = startLine - 1;
if (!lines[s0].includes('/* ---')) s0 = startLine;
const block = lines.slice(s0, endLine);
const rest = lines.slice(0, s0).concat(lines.slice(endLine));

const t = rest.findIndex(l => l.includes('2. 公式与作图渲染'));
const t0 = rest[t - 1].includes('/* ---') ? t - 1 : t;
const out = rest.slice(0, t0).concat(block, rest.slice(t0));
fs.writeFileSync(p, out.join('\n'), 'utf8');
console.log('moved block of ' + block.length + ' lines; total ' + out.length);
